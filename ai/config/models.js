'use strict';

/**
 * Central AI provider and model configuration.
 *
 * Model identifiers must not be duplicated anywhere else in application code.
 * Re-verify provider availability and limits before changing these values.
 */
const MODEL_CONFIG = Object.freeze({
  STT_MODEL: 'whisper-large-v3-turbo',
  LLM_MODEL: 'openai/gpt-oss-20b',
  LLM_MODEL_FALLBACK: 'openai/gpt-oss-120b',
  CONFIDENCE_HIGH: 0.9,
  CONFIDENCE_MEDIUM: 0.7,
  MAX_VOICE_NOTE_SECONDS: 60,
  FALLBACK_ENABLED: true,
  FALLBACK_MODE: 'rule-based',
  LOG_AI_REQUESTS: true,
  PROVIDER_BASE_URL: 'https://api.groq.com/openai/v1',
});

module.exports = MODEL_CONFIG;
