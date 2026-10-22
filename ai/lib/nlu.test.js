'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { confidenceAction, fallbackClassify, validateDay3 } = require('./nlu');

test('extracts Day 3 intents with deterministic fallback', () => {
  const list = fallbackClassify('I wan list black heels, 10 pairs, selling price 45k, cost price 30k.', { photoProvided: true });
  assert.equal(list.intent, 'LIST_PRODUCT');
  assert.deepEqual(list.entities, { product_name: 'black heels', selling_price_ngn: 45000, cost_price_ngn: 30000, quantity: 10 });
  assert.equal(fallbackClassify('Make the heels price 50k.').intent, 'EDIT_PRODUCT');
  assert.equal(fallbackClassify('Put 5 heels join stock.').intent, 'ADD_STOCK');
  assert.equal(fallbackClassify('Na so.').intent, 'CONFIRM');
  assert.equal(fallbackClassify('No be so.').intent, 'DENY');
});

test('extracts optional LIST category and description when supplied', () => {
  const result = fallbackClassify('List black heels, 10 pairs, selling 45k, cost 30k, category shoes, description office wear.', { photoProvided: true });
  assert.equal(result.entities.category, 'shoes');
  assert.equal(result.entities.description, 'office wear');
});

test('enforces confidence branches without bypassing confirmation', () => {
  assert.equal(confidenceAction(0.9), 'READ_BACK_AND_CONFIRM');
  assert.equal(confidenceAction(0.7), 'CLARIFY_THEN_CONFIRM');
  assert.equal(confidenceAction(0.69), 'REPEAT_REPHRASE_OR_TYPE');
});

test('blocks validation failures but keeps warnings explicit', () => {
  const missing = validateDay3('LIST_PRODUCT', { product_name: 'heels', selling_price_ngn: 0, cost_price_ngn: 10, quantity: 1 });
  assert.equal(missing.valid, false);
  const warning = validateDay3('LIST_PRODUCT', { product_name: 'heels', selling_price_ngn: 100, cost_price_ngn: 120, quantity: 1 }, { photoProvided: false });
  assert.equal(warning.valid, true);
  assert.ok(warning.issues.includes('cost_above_selling_price_warning'));
  assert.ok(warning.issues.includes('photo_missing_warning'));
  const ambiguous = validateDay3('EDIT_PRODUCT', { product_name: 'heels', field: 'selling_price', new_value: 50000 }, { productMatches: 2 });
  assert.equal(ambiguous.valid, false);
  assert.ok(ambiguous.issues.includes('product_ambiguous'));
  const missingProduct = validateDay3('ADD_STOCK', { product_name: 'heels', quantity: 5 }, { productMatches: 0 });
  assert.equal(missingProduct.valid, false);
  assert.ok(missingProduct.issues.includes('product_not_found'));
  const tooMany = validateDay3('ADD_STOCK', { product_name: 'heels', quantity: 8 }, { productMatches: 1, availableStock: 5 });
  assert.equal(tooMany.valid, false);
  assert.ok(tooMany.issues.includes('quantity_exceeds_available_stock'));
});

test('falls back when provider is unavailable', async () => {
  const { classifyWithProvider } = require('./nlu');
  const client = { chat: { completions: { create: async () => { const error = new Error('offline'); error.status = 503; throw error; } } } };
  const result = await classifyWithProvider('I wan list black heels, 10 pairs, selling price 45k, cost price 30k.', { client, context: { photoProvided: true } });
  assert.equal(result.source, 'rule-based');
  assert.equal(result.intent, 'LIST_PRODUCT');
});

test('retries 429 responses and then falls back without dropping the message', async () => {
  const { classifyWithProvider } = require('./nlu');
  let attempts = 0;
  const client = { chat: { completions: { create: async () => {
    attempts += 1;
    const error = new Error('rate limited');
    error.status = 429;
    error.headers = { 'retry-after': '0' };
    throw error;
  } } } };
  const result = await classifyWithProvider('I wan list black heels, 10 pairs, selling price 45k, cost price 30k.', { client, context: { photoProvided: true } });
  assert.equal(attempts, 3);
  assert.equal(result.source, 'rule-based');
  assert.equal(result.intent, 'LIST_PRODUCT');
});

test('logs deterministic confirmations as NLU extractions', async () => {
  const records = [];
  const result = await require('./nlu').classifyWithProvider('Yes', { logger: async (record) => records.push(record) });
  assert.equal(result.intent, 'CONFIRM');
  assert.equal(records.length, 1);
  assert.equal(records[0].event, 'nlu_extraction');
  assert.equal(records[0].confidence, 0.96);
});
