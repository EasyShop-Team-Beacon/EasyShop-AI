'use strict';

const fs = require('node:fs');
const path = require('node:path');
const OpenAI = require('openai');
const MODEL_CONFIG = require('./config/models');

const AUDIO_PATH = path.join(__dirname, 'test-assets', 'connection-sample.ogg');
const MAX_ATTEMPTS = 3;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function retryAfterSeconds(error) {
  const headerValue = error?.headers?.get?.('retry-after') ?? error?.headers?.['retry-after'];
  const parsed = Number(headerValue);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function print429Guidance(error, label) {
  const retryAfter = retryAfterSeconds(error);
  const firstWait = retryAfter ?? 1;
  console.log(`[429 handler: ${label}] Retry after ${firstWait} second(s) when allowed.`);
  console.log('[429 handler] Otherwise use capped exponential backoff with jitter, then the rule-based fallback.');
}

async function with429Backoff(operation, label) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      if (error?.status !== 429) throw error;
      print429Guidance(error, label);
      if (attempt === MAX_ATTEMPTS) throw error;
      const retryAfter = retryAfterSeconds(error);
      const baseMs = retryAfter === null ? 2 ** (attempt - 1) * 1000 : retryAfter * 1000;
      const jitterMs = Math.floor(Math.random() * 250);
      await sleep(Math.min(baseMs + jitterMs, 8000));
    }
  }
  throw new Error('Retry loop ended unexpectedly.');
}

function publicError(error) {
  return {
    status: error?.status ?? null,
    name: error?.name ?? 'Error',
    message: error?.message ?? 'Unknown error',
  };
}

async function main() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is required in the environment.');
  }
  if (!fs.existsSync(AUDIO_PATH)) {
    throw new Error(`Missing test audio: ${AUDIO_PATH}`);
  }

  const client = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: MODEL_CONFIG.PROVIDER_BASE_URL,
    timeout: 30000,
    maxRetries: 0,
  });

  const textStarted = performance.now();
  const textResponse = await with429Backoff(
    () => client.chat.completions.create({
      model: MODEL_CONFIG.LLM_MODEL,
      messages: [
        {
          role: 'user',
          content: 'Return only JSON with intent STOCK_QUERY and product black shirts.',
        },
      ],
      temperature: 0,
    }),
    'text request',
  );
  console.log(`[text] model=${MODEL_CONFIG.LLM_MODEL} latency_ms=${Math.round(performance.now() - textStarted)}`);
  console.log(`[text] raw_response=${JSON.stringify(textResponse)}`);

  const audioStarted = performance.now();
  const audioResponse = await with429Backoff(
    () => client.audio.transcriptions.create({
      file: fs.createReadStream(AUDIO_PATH),
      model: MODEL_CONFIG.STT_MODEL,
      response_format: 'json',
    }),
    'audio request',
  );
  console.log(`[audio] model=${MODEL_CONFIG.STT_MODEL} latency_ms=${Math.round(performance.now() - audioStarted)}`);
  console.log(`[audio] raw_response=${JSON.stringify(audioResponse)}`);

  print429Guidance(
    { status: 429, headers: { 'retry-after': '2' } },
    'simulated deterministic handler check',
  );

  try {
    await client.chat.completions.create({
      model: MODEL_CONFIG.LLM_MODEL,
      messages: [],
    });
    console.log('[malformed] provider unexpectedly accepted the malformed request.');
  } catch (error) {
    console.log(`[malformed] raw_error=${JSON.stringify(publicError(error))}`);
    console.log(`[fallback] enabled=${MODEL_CONFIG.FALLBACK_ENABLED} mode=${MODEL_CONFIG.FALLBACK_MODE}`);
    console.log('[fallback] malformed or invalid provider requests are not retried.');
  }
}

if (!process.env.NODE_TEST_CONTEXT) {
  main().catch((error) => {
    if (error?.status === 429) print429Guidance(error, 'final failure');
    console.error(`[connection-test] failed=${JSON.stringify(publicError(error))}`);
    process.exitCode = 1;
  });
}

module.exports = { main, print429Guidance, retryAfterSeconds, with429Backoff };
