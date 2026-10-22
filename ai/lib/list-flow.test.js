'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { ListFlow } = require('./list-flow');

const entities = { product_name: 'black heels', selling_price_ngn: 45000, cost_price_ngn: 30000, quantity: 10 };

test('saves only after explicit confirmation and returns M3, M4 and M5', async () => {
  let calls = 0;
  const flow = new ListFlow({ productsApi: { create: async (input) => { calls += 1; return { ...input, name: input.product_name, catalog_url: 'https://shop.example/p/1' }; } } });
  assert.equal(flow.propose('seller-1', entities).saved, false);
  assert.equal(calls, 0);
  const result = await flow.handle('seller-1', 'CONFIRM');
  assert.equal(result.saved, true);
  assert.equal(calls, 1);
  assert.equal(result.messages.length, 3);
  assert.match(result.messages[2], /45,000.*10.*https:\/\/shop\.example\/p\/1/);
});

test('deny, cancel, stale and expired confirmations never save', async () => {
  let calls = 0;
  let now = 0;
  const flow = new ListFlow({ productsApi: { create: async () => { calls += 1; } }, now: () => now });
  flow.propose('deny', entities);
  assert.equal((await flow.handle('deny', 'DENY')).saved, false);
  flow.propose('cancel', entities);
  assert.equal((await flow.handle('cancel', 'CANCEL')).saved, false);
  assert.equal((await flow.handle('missing', 'CONFIRM')).saved, false);
  flow.propose('expired', entities);
  now = 30 * 60 * 1000 + 1;
  assert.equal((await flow.handle('expired', 'CONFIRM')).saved, false);
  assert.equal(calls, 0);
});

test('seller-facing warnings are emitted at the correct confirmation stage', async () => {
  const flow = new ListFlow({ productsApi: { create: async (input) => ({ ...input, name: input.product_name, catalog_url: 'https://shop.example/p/1' }) } });
  const proposal = flow.propose('seller-warning', { ...entities, selling_price_ngn: 20000, cost_price_ngn: 30000 }, 'English', ['cost_above_selling_price_warning', 'photo_missing_warning']);
  assert.match(proposal.message, /cost is more than the selling price/i);
  const saved = await flow.handle('seller-warning', 'CONFIRM');
  assert.match(saved.messages.at(-1), /saved without a photo/i);
});
