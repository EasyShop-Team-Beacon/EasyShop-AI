'use strict';

const fs = require('node:fs');
const OpenAI = require('openai');
const MODEL_CONFIG = require('../config/models');
const { renderMessage } = require('./messages');
const { classifyWithProvider } = require('./nlu');

function createClient(apiKey = process.env.GROQ_API_KEY) {
  return new OpenAI({ apiKey, baseURL: MODEL_CONFIG.PROVIDER_BASE_URL, timeout: 30000, maxRetries: 0 });
}

async function transcribeVoiceNote({ filePath, durationSeconds, language = 'English', optInStore = false, client = createClient(), logger = () => {} }) {
  if (durationSeconds > MODEL_CONFIG.MAX_VOICE_NOTE_SECONDS) {
    if (!optInStore) await fs.promises.rm(filePath, { force: true });
    return { ok: false, code: 'VOICE_TOO_LONG', message: renderMessage('LONG_VOICE', {}, language) };
  }
  const started = performance.now();
  try {
    const response = await client.audio.transcriptions.create({ file: fs.createReadStream(filePath), model: MODEL_CONFIG.STT_MODEL, response_format: 'json' });
    const transcript = String(response.text ?? '').trim();
    if (!transcript || (response.confidence != null && response.confidence < MODEL_CONFIG.CONFIDENCE_MEDIUM)) throw new Error('Empty or low-confidence transcript');
    logger({ event: 'transcription', model: MODEL_CONFIG.STT_MODEL, latency_ms: Math.round(performance.now() - started), audio_seconds: durationSeconds, transcript_length: transcript.length });
    return { ok: true, transcript };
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

module.exports = { processVoiceNote, transcribeVoiceNote };
