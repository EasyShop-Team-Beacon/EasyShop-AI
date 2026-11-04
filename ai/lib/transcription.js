'use strict';

const fs = require('node:fs');
const OpenAI = require('openai');
const MODEL_CONFIG = require('../config/models');
const { renderMessage } = require('./messages');
const { classifyWithProvider } = require('./nlu');

const TRANSCRIPTION_PROMPT = 'Nigerian English and Nigerian Pidgin business messages. Preserve Nigerian Pidgin wording. Spell wan, don, sell am, heels, slippers, shoes, bags, pair, pairs, stock, cost, selling price, transport, market, list, sell, spend, and increase. Prices may use k, such as 12k, 30k, 34k, or 45k.';

function createClient(apiKey = process.env.GROQ_API_KEY) {
  return new OpenAI({ apiKey, baseURL: MODEL_CONFIG.PROVIDER_BASE_URL, timeout: 30000, maxRetries: 0 });
}

function normalizeVoiceTranscript(transcript, language = 'English') {
  const raw = String(transcript).trim();
  const listingContext = /\b(?:list|selling|sell|cost|stock)\b/i.test(raw);
  let normalized = raw;
  if (listingContext) {
    normalized = normalized
      .replace(/\bdesigner\s+eels\b/gi, 'Designer heels')
      .replace(/\b(\d+)\s*piers\b/gi, '$1 pairs')
      .replace(/\b(\d+)p\b/gi, '$1 pairs');
  }
  if (/pidgin/i.test(language)) {
    normalized = normalized
      .replace(/\bi\s+(?:won(?:'t)?|want to)\s+list\b/gi, 'I wan list')
      .replace(/\bsell them\b/gi, 'sell am')
      .replace(/\bi\s+(?:do not|don't)\s+spend\b/gi, 'I don spend');
  }
  return normalized;
}

async function transcribeVoiceNote({ filePath, durationSeconds, language = 'English', optInStore = false, client = createClient(), logger = () => {} }) {
  if (durationSeconds > MODEL_CONFIG.MAX_VOICE_NOTE_SECONDS) {
    if (!optInStore) await fs.promises.rm(filePath, { force: true });
    return { ok: false, code: 'VOICE_TOO_LONG', message: renderMessage('LONG_VOICE', {}, language) };
  }
  const started = performance.now();
  try {
    const response = await client.audio.transcriptions.create({
      file: fs.createReadStream(filePath),
      model: MODEL_CONFIG.STT_MODEL,
      language: 'en',
      prompt: TRANSCRIPTION_PROMPT,
      response_format: 'json',
      temperature: 0,
    });
    const rawTranscript = String(response.text ?? '').trim();
    if (!rawTranscript || (response.confidence != null && response.confidence < MODEL_CONFIG.CONFIDENCE_MEDIUM)) throw new Error('Empty or low-confidence transcript');
    const transcript = normalizeVoiceTranscript(rawTranscript, language);
    logger({ event: 'transcription', model: MODEL_CONFIG.STT_MODEL, latency_ms: Math.round(performance.now() - started), audio_seconds: durationSeconds, transcript_length: transcript.length, normalized: transcript !== rawTranscript });
    return { ok: true, transcript, rawTranscript };
  } catch (error) {
    logger({ event: 'transcription_failure', model: MODEL_CONFIG.STT_MODEL, latency_ms: Math.round(performance.now() - started), audio_seconds: durationSeconds, status: error?.status ?? null });
    return { ok: false, code: 'TRANSCRIPTION_FAILED', message: renderMessage('M18', {}, language) };
  } finally {
    if (!optInStore) await fs.promises.rm(filePath, { force: true });
  }
}

async function processVoiceNote(options) {
  const transcription = await transcribeVoiceNote(options);
  if (!transcription.ok) return transcription;
  return { ...transcription, nlu: await classifyWithProvider(transcription.transcript, options) };
}

module.exports = { normalizeVoiceTranscript, processVoiceNote, transcribeVoiceNote };
