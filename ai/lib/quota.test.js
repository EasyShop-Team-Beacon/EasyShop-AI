'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const MODEL_CONFIG = require('../config/models');
const { DailyQuotaTracker } = require('./quota');

test('tracks daily STT and LLM usage and calculates headroom', async () => {
  const tracker = new DailyQuotaTracker();
  await tracker.record({ event: 'transcription', model: MODEL_CONFIG.STT_MODEL, audio_seconds: 12 });
  await tracker.record({ event: 'nlu_extraction', model: MODEL_CONFIG.LLM_MODEL, tokens: 240 });
  const snapshot = tracker.snapshot();
  assert.equal(snapshot.usage.sttRequestsDay, 1);
  assert.equal(snapshot.usage.audioSecondsDay, 12);
  assert.equal(snapshot.usage.llmRequestsDay, 1);
  assert.equal(snapshot.usage.llmTokensMinute, 240);
  assert.equal(snapshot.byRole.primary.requests, 1);
  assert.equal(snapshot.alert, false);
});

test('tracks fallback-model usage separately', async () => {
  const tracker = new DailyQuotaTracker();
  await tracker.record({ event: 'nlu_extraction', model: MODEL_CONFIG.LLM_MODEL_FALLBACK, tokens: 100 });
  const snapshot = tracker.snapshot();
  assert.equal(snapshot.byRole.fallback.requests, 1);
  assert.equal(snapshot.byRole.fallback.tokens, 100);
});
