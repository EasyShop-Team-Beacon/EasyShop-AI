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

test('detects English and Day 4 Pidgin denial language', () => {
  assert.equal(fallbackClassify('Change the price of the heels to 50k.').language, 'English');
  assert.equal(fallbackClassify('E no correct.').language, 'Nigerian Pidgin');
  assert.equal(fallbackClassify('Na lie, no save am.').language, 'Nigerian Pidgin');
});

test('extracts optional LIST category and description when supplied', () => {
  const result = fallbackClassify('List black heels, 10 pairs, selling 45k, cost 30k, category shoes, description office wear.', { photoProvided: true });
  assert.equal(result.entities.category, 'shoes');
  assert.equal(result.entities.description, 'office wear');
});

test('extracts the exact PRD listing example without an explicit list verb', () => {
  const result = fallbackClassify('Designer heels, selling for 45k, cost 30k, I have 10 pairs', { photoProvided: true });
  assert.equal(result.intent, 'LIST_PRODUCT');
  assert.deepEqual(result.entities, { product_name: 'Designer heels', selling_price_ngn: 45000, cost_price_ngn: 30000, quantity: 10 });
});

test('extracts and validates Day 4 edit and stock fields', () => {
  assert.deepEqual(fallbackClassify('Change the price of the heels to 50k.', { productMatches: 1 }).entities, { product_name: 'heels', field: 'selling_price', new_value: 50000 });
  assert.deepEqual(fallbackClassify('Make the heels cost price 30k.', { productMatches: 1 }).entities, { product_name: 'heels', field: 'cost_price', new_value: 30000 });
  assert.deepEqual(fallbackClassify('Add 5 more heels.', { productMatches: 1 }).entities, { product_name: 'heels', quantity: 5 });
  assert.deepEqual(fallbackClassify('Rename small tote bag to Mini Tote.', { productMatches: 1 }).entities, { product_name: 'small tote bag', field: 'name', new_value: 'Mini Tote' });
  assert.deepEqual(fallbackClassify('Make red gown category be evening wear.', { productMatches: 1 }).entities, { product_name: 'red gown', field: 'category', new_value: 'evening wear' });
  assert.deepEqual(fallbackClassify('Make red gown description be dinner dress.', { productMatches: 1 }).entities, { product_name: 'red gown', field: 'description', new_value: 'dinner dress' });
  assert.deepEqual(fallbackClassify('Make heels quantity be 12.', { productMatches: 1 }).entities, { product_name: 'heels', field: 'quantity', new_value: 12 });
  const floorConflict = validateDay3('EDIT_PRODUCT', { product_name: 'heels', field: 'selling_price', new_value: 30000 }, { productMatches: 1, existingFloorPrice: 32000 });
  assert.equal(floorConflict.valid, false);
  assert.ok(floorConflict.issues.includes('floor_above_selling_price'));
});

test('rule fallback covers all six approved Day 4 Pidgin rows', () => {
  const cases = [
    ['Abeg change the cost price of the blue slippers to 8k.', 'EDIT_PRODUCT'],
    ['Make red gown category be evening wear.', 'EDIT_PRODUCT'],
    ['Add 7 more Ankara bags.', 'ADD_STOCK'],
    ['Put ten white shirts join stock.', 'ADD_STOCK'],
    ['Na lie, no save am.', 'DENY'],
    ['E correct, go ahead.', 'CONFIRM'],
  ];
  for (const [message, intent] of cases) assert.equal(fallbackClassify(message, { productMatches: 1 }).intent, intent);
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
  assert.equal(result.source, 'rule-based-fallback');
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
  assert.equal(result.source, 'rule-based-fallback');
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

test('provider UNKNOWN cannot invent entities or enter a confirmation branch', async () => {
  const { classifyWithProvider } = require('./nlu');
  const client = { chat: { completions: { create: async () => ({
    choices: [{ message: { content: JSON.stringify({ intent: 'UNKNOWN', confidence: 0.99, entities: { product_name: 'invented' } }) } }],
    usage: { total_tokens: 1 },
  }) } } };
  const result = await classifyWithProvider('Do that thing', { client });
  assert.equal(result.intent, 'UNKNOWN');
  assert.deepEqual(result.entities, {});
  assert.equal(result.action, 'REPEAT_REPHRASE_OR_TYPE');
});

test('extracts and validates SET_FLOOR_PRICE, no-bargain and counter limit', () => {
  const floor = fallbackClassify('Lowest price for the heels na 32k. Only one counter', { productMatches: 1, sellingPrice: 45000 });
  assert.equal(floor.intent, 'SET_FLOOR_PRICE');
  assert.deepEqual(floor.entities, { product_name: 'heels', floor_price_ngn: 32000, negotiation_enabled: true, max_counter_offers: 1 });
  assert.equal(floor.validation.valid, true);
  const disabled = fallbackClassify('No bargain for the heels', { productMatches: 1, sellingPrice: 45000 });
  assert.equal(disabled.entities.negotiation_enabled, false);
  assert.equal(disabled.entities.floor_price_ngn, null);
  const above = fallbackClassify('Set my lowest for the shoes to 50k', { productMatches: 1, sellingPrice: 45000 });
  assert.equal(above.validation.valid, false);
  assert.ok(above.validation.issues.includes('floor_above_selling_price'));
});

test('floor equal to selling price disables negotiation and max counters are 1-2', () => {
  const entities = { product_name: 'heels', floor_price_ngn: 45000, negotiation_enabled: true, max_counter_offers: 2 };
  assert.equal(validateDay3('SET_FLOOR_PRICE', entities, { productMatches: 1, sellingPrice: 45000 }).valid, true);
  assert.equal(entities.negotiation_enabled, false);
  assert.equal(validateDay3('SET_FLOOR_PRICE', { ...entities, max_counter_offers: 3 }, { productMatches: 1, sellingPrice: 45000 }).valid, false);
});

test('hardens Pidgin floor words and rejects three counters', () => {
  const words = fallbackClassify('My last price for the bag na thirty-two thousand', { productMatches: 1, sellingPrice: 45000 });
  assert.equal(words.entities.floor_price_ngn, 32000);
  const counters = fallbackClassify('My last price for the bag na 30k. Three counters', { productMatches: 1, sellingPrice: 45000 });
  assert.equal(counters.entities.max_counter_offers, 3);
  assert.ok(counters.validation.issues.includes('max_counter_offers_out_of_range'));
});

test('extracts Tier 1 hide and target-margin settings', () => {
  const hidden = fallbackClassify('Hide the old leather belt from my catalogue', { productMatches: 1 });
  assert.equal(hidden.intent, 'HIDE_PRODUCT');
  assert.deepEqual(hidden.entities, { product_name: 'old leather belt' });
  const margin = fallbackClassify('Make my target margin 35 percent');
  assert.equal(margin.intent, 'SET_TARGET_MARGIN');
  assert.deepEqual(margin.entities, { target_margin_percent: 35 });
  assert.equal(fallbackClassify('Set target margin to 0 percent').validation.valid, false);
});
