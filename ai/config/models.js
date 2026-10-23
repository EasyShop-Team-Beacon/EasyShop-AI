/**
 * @file /ai/config/models.js
 * @description Centralized AI configurations, endpoints, and model identifiers.
 * 
 * ⚠️ CONFORMANCE NOTICE (PRD 15.4, NFR-12.8.4): 
 * No model name or provider endpoint may appear anywhere else in the codebase.
 * Always import these configurations directly from this module.
 */

module.exports = {
  // Model Identifiers (Verified from Groq Console on [DATE])
  STT_MODEL: 'whisper-large-v3',
  LLM_MODEL: 'openai/gpt-oss-120b',
  LLM_MODEL_FALLBACK: 'openai/gpt-oss-20b',

  // Confidence Thresholds
  CONFIDENCE_HIGH: 0.90,
  CONFIDENCE_MEDIUM: 0.70,

  // Voice Note Constraints
  MAX_VOICE_NOTE_SECONDS: 60,

  // Fallback & Resiliency Configurations
  FALLBACK_ENABLED: true,
  FALLBACK_MODE: 'rule-based',

  // Logging & Telemetry
  LOG_AI_REQUESTS: true,

  // Provider API Endpoint (Groq OpenAI-Compatible Endpoint - PRD 17.13)
  PROVIDER_BASE_URL: 'https://api.groq.com/openai/v1'
};