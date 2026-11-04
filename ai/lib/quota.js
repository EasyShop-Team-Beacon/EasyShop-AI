'use strict';

const MODEL_CONFIG = require('../config/models');

const LIMITS = Object.freeze({
  stt: { requestsPerDay: 2000, audioSecondsPerHour: 7200, audioSecondsPerDay: 28800 },
  llm: { requestsPerDay: 1000, tokensPerMinute: 8000 },
});

function quotaHeadroom(usage) {
  const checks = [
    ['audio_seconds_hour', usage.audioSecondsHour ?? 0, LIMITS.stt.audioSecondsPerHour],
    ['audio_seconds_day', usage.audioSecondsDay ?? 0, LIMITS.stt.audioSecondsPerDay],
    ['stt_requests_day', usage.sttRequestsDay ?? 0, LIMITS.stt.requestsPerDay],
    ['llm_requests_day', usage.llmRequestsDay ?? 0, LIMITS.llm.requestsPerDay],
    ['llm_tokens_minute', usage.llmTokensMinute ?? 0, LIMITS.llm.tokensPerMinute],
  ].map(([metric, used, limit]) => ({ metric, used, limit, remaining: limit - used, remainingPercent: (limit - used) / limit * 100 }));
  return { models: { stt: MODEL_CONFIG.STT_MODEL, primary: MODEL_CONFIG.LLM_MODEL, fallback: MODEL_CONFIG.LLM_MODEL_FALLBACK }, checks, alert: checks.some((item) => item.remainingPercent <= 20) };
}

class DailyQuotaTracker {
  constructor() {
    this.usage = { audioSecondsHour: 0, audioSecondsDay: 0, sttRequestsDay: 0, llmRequestsDay: 0, llmTokensMinute: 0 };
    this.byRole = {
      stt: { requests: 0, tokens: 0, audioSeconds: 0 },
      primary: { requests: 0, tokens: 0, audioSeconds: 0 },
      fallback: { requests: 0, tokens: 0, audioSeconds: 0 },
    };
  }

  async record(event) {
    if (event.event === 'transcription' || event.event === 'transcription_failure') {
      this.usage.sttRequestsDay += 1;
      this.usage.audioSecondsHour += Number(event.audio_seconds ?? 0);
      this.usage.audioSecondsDay += Number(event.audio_seconds ?? 0);
      this.byRole.stt.requests += 1;
      this.byRole.stt.audioSeconds += Number(event.audio_seconds ?? 0);
    } else if (event.event === 'nlu_extraction' || event.event === 'nlu_fallback') {
      const role = event.model === MODEL_CONFIG.LLM_MODEL_FALLBACK ? 'fallback' : 'primary';
      this.usage.llmRequestsDay += event.model ? 1 : 0;
      this.usage.llmTokensMinute += Number(event.tokens ?? 0);
      this.byRole[role].requests += event.model ? 1 : 0;
      this.byRole[role].tokens += Number(event.tokens ?? 0);
    }
    return this.snapshot();
  }

  snapshot() {
    return { usage: { ...this.usage }, byRole: structuredClone(this.byRole), ...quotaHeadroom(this.usage) };
  }
}

module.exports = { DailyQuotaTracker, LIMITS, quotaHeadroom };
