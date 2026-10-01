'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const config = require('./models');

const REQUIRED_KEYS = [
  'STT_MODEL',
  'LLM_MODEL',
  'LLM_MODEL_FALLBACK',
  'CONFIDENCE_HIGH',
  'CONFIDENCE_MEDIUM',
  'MAX_VOICE_NOTE_SECONDS',
  'FALLBACK_ENABLED',
  'FALLBACK_MODE',
  'LOG_AI_REQUESTS',
  'PROVIDER_BASE_URL',
];

test('exports the complete immutable configuration contract', () => {
  assert.deepEqual(Object.keys(config).sort(), REQUIRED_KEYS.sort());
  assert.equal(Object.isFrozen(config), true);
});

test('defines valid model and provider values', () => {
  assert.equal(typeof config.STT_MODEL, 'string');
  assert.ok(config.STT_MODEL.length > 0);
  assert.equal(typeof config.LLM_MODEL, 'string');
  assert.ok(config.LLM_MODEL.length > 0);
  assert.equal(typeof config.LLM_MODEL_FALLBACK, 'string');
  assert.ok(config.LLM_MODEL_FALLBACK.length > 0);
  assert.notEqual(config.LLM_MODEL, config.LLM_MODEL_FALLBACK);

  const providerUrl = new URL(config.PROVIDER_BASE_URL);
  assert.equal(providerUrl.protocol, 'https:');
});

test('defines safe thresholds, voice duration, and fallback controls', () => {
  assert.ok(config.CONFIDENCE_HIGH > config.CONFIDENCE_MEDIUM);
  assert.ok(config.CONFIDENCE_HIGH <= 1);
  assert.ok(config.CONFIDENCE_MEDIUM >= 0);
  assert.equal(config.MAX_VOICE_NOTE_SECONDS, 60);
  assert.equal(config.FALLBACK_ENABLED, true);
  assert.equal(config.FALLBACK_MODE, 'rule-based');
  assert.equal(config.LOG_AI_REQUESTS, true);
});
