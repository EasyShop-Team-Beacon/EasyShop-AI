'use strict';

const OpenAI = require('openai');
const MODEL_CONFIG = require('../config/models');
const { parseMoney } = require('./parsers');
const { withProviderBackoff } = require('./nlu');

const OUTPUT_KEYS = new Set(['type', 'amount_ngn', 'reason']);
const ACCEPTANCE = /^(?:yes|yes[, ]+i (?:gree|accept)|i accept(?: am)?|deal|ok(?:ay)?|ok[, ]+na so|fine|i(?:'|’)ll take it|send it|sold|na so|i gree|e go|no wahala)[.! ]*$/i;
const EXPLICIT_REFUSAL = /\b(?:never(?:\s+o)?|no way|too much|too expensive)\b/i;
const OFFER_CUE = /\b(?:give|offer|price|pay|do|make e be|i get|i fit|fit do|for am|want|take|buy|how about)\b|\bfor\s+(?:₦|n)?\d/i;
const QUANTITY_PHRASE = /\b\d+\s+(?:bags?|pairs?|pieces?|packs?|units?|items?|shoes?|heels?|sandals?|slippers?|shirts?|gowns?|cartons?)\b/gi;

function createClient(apiKey = process.env.GROQ_API_KEY) {
  return new OpenAI({ apiKey, baseURL: MODEL_CONFIG.PROVIDER_BASE_URL, timeout: 30000, maxRetries: 0 });
}

function amountCandidates(text) {
  const source = String(text).replace(QUANTITY_PHRASE, ' ');
  const matches = source.match(/(?:₦|\bN\s*)?\d[\d,]*(?:\.\d+)?\s*k\b|(?:₦|\bN\s*)?\d[\d,]*\b|\b(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?\s+thousand\b/gi) ?? [];
  return matches
    .map((raw) => {
      const bareNum = Number(String(raw).replace(/,/g, ''));
      const useListing = Number.isFinite(bareNum) && bareNum > 0 && bareNum < 200;
      return { raw, value: parseMoney(raw, { listingContext: useListing }) };
    })
    .filter((item) => Number.isInteger(item.value) && item.value > 0);
}

function sanitizeBuyerResult(value) {
  const type = value?.type;
  if (type === 'accept') return { type: 'accept' };
  if (type === 'offer' && Number.isInteger(Number(value.amount_ngn)) && Number(value.amount_ngn) > 0) {
    return { type: 'offer', amount_ngn: Number(value.amount_ngn) };
  }
  return { type: 'unknown', reason: String(value?.reason || 'off-topic').slice(0, 80) };
}

function interpretBuyerMessage(text) {
  const value = String(text).trim();
  if (ACCEPTANCE.test(value)) return { type: 'accept', confidence: 0.97, source: 'rule-based' };
  if (EXPLICIT_REFUSAL.test(value)) return { type: 'unknown', reason: 'explicit refusal', confidence: 0.4, source: 'rule-based' };
  const amounts = amountCandidates(value);
  if (/\bbetween\b.+\band\b/i.test(value) && amounts.length >= 2) {
    return { type: 'offer', amount_ngn: Math.min(...amounts.map((item) => item.value)), confidence: 0.9, source: 'rule-based' };
  }
  if (amounts.length > 1 && new Set(amounts.map((item) => item.value)).size > 1) {
    return { type: 'unknown', reason: 'ambiguous multiple amounts', confidence: 0.45, source: 'rule-based' };
  }
  if (amounts.length === 1 && (OFFER_CUE.test(value) || /^(?:(?:₦|N\s*)?\d[\d,]*(?:\.\d+)?(?:\s*k)?|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\s+thousand)[.!? ]*$/i.test(value))) {
    const confidence = /^(?:₦|N\s*)?\d{1,2}[? ]*$/.test(value) ? 0.78 : 0.95;
    return { type: 'offer', amount_ngn: amounts[0].value, confidence, source: 'rule-based' };
  }
  return { type: 'unknown', reason: 'off-topic or no clear offer', confidence: 0.4, source: 'rule-based' };
}

function safeJson(text) {
  return JSON.parse(String(text).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
}

async function interpretBuyerMessageWithProvider(text, { client = null, context = {}, logger = () => {} } = {}) {
  const started = performance.now();
  const deterministic = interpretBuyerMessage(text);
  if (deterministic.type !== 'unknown' || deterministic.reason === 'explicit refusal') {
    return { ...deterministic, latency_ms: Math.round(performance.now() - started), usage: null };
  }
  try {
    const safeContext = {
      product_id: context.product_id ?? null,
      listed_price: context.listed_price ?? null,
      counters_made: context.counters_made ?? null,
      previous_offer: context.previous_offer ?? null,
    };
    const response = await withProviderBackoff(() => (client ?? createClient()).chat.completions.create({
      model: MODEL_CONFIG.LLM_MODEL,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'Interpret a buyer bargaining message. Return strict JSON only: {"type":"offer","amount_ngn":integer}, {"type":"accept"}, or {"type":"unknown","reason":"short reason"}. A bare number in an offer context means thousands of naira. Never choose or return a counter, floor, cost, max counters, decided price, reply, or prose.',
        },
        { role: 'user', content: JSON.stringify({ message: String(text), context: safeContext }) },
      ],
    }));
    const result = sanitizeBuyerResult(safeJson(response.choices[0]?.message?.content));
    const enriched = {
      ...result,
      confidence: result.type === 'unknown' ? 0.45 : 0.9,
      source: 'provider',
      usage: response.usage ?? null,
      latency_ms: Math.round(performance.now() - started),
    };
    await logger({
      event: 'buyer_interpretation',
      type: result.type,
      source: 'provider',
      latency_ms: enriched.latency_ms,
      tokens: response.usage?.total_tokens ?? null,
    });
    return enriched;
  } catch (error) {
    await logger({
      event: 'buyer_interpretation_fallback',
      source: 'rule-based',
      status: error?.status ?? null,
      error_name: error?.name ?? 'Error',
    });
    return { ...deterministic, latency_ms: Math.round(performance.now() - started), usage: null };
  }
}

function publicBuyerJson(result) {
  return Object.fromEntries(Object.entries(sanitizeBuyerResult(result)).filter(([key]) => OUTPUT_KEYS.has(key)));
}

module.exports = {
  ACCEPTANCE,
  EXPLICIT_REFUSAL,
  amountCandidates,
  interpretBuyerMessage,
  interpretBuyerMessageWithProvider,
  publicBuyerJson,
  sanitizeBuyerResult,
};