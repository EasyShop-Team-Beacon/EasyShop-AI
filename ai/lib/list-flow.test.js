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
  const missing = await flow.handle('missing', 'CONFIRM');
  assert.equal(missing.saved, false);
  assert.equal(missing.message, 'There is nothing waiting. What would you like to do?');
  flow.propose('expired', entities);
  now = 30 * 60 * 1000 + 1;
  const expired = await flow.handle('expired', 'CONFIRM');
  assert.equal(expired.saved, false);
  assert.equal(expired.message, 'That request expired. Please send it again.');
  assert.equal(calls, 0);
});

test('seller-facing warnings are emitted at the correct confirmation stage', async () => {
  const flow = new ListFlow({ productsApi: { create: async (input) => ({ ...input, name: input.product_name, catalog_url: 'https://shop.example/p/1' }) } });
  const proposal = flow.propose('seller-warning', { ...entities, selling_price_ngn: 20000, cost_price_ngn: 30000 }, 'English', ['cost_above_selling_price_warning', 'photo_missing_warning']);
  assert.match(proposal.message, /cost is more than the selling price/i);
  const saved = await flow.handle('seller-warning', 'CONFIRM');
  assert.match(saved.messages.at(-1), /saved without a photo/i);
});

test('DENY accepts a correction, reads back again and still waits for Yes', async () => {
  let calls = 0;
  const flow = new ListFlow({ productsApi: { create: async (input) => { calls += 1; return { ...input, id: 'p1', name: input.product_name, catalog_url: 'https://shop.example/p/1' }; } } });
  flow.propose('seller-correction', entities);
  const denied = await flow.handle('seller-correction', 'DENY');
  assert.match(denied.message, /Which detail is wrong/);
  assert.equal(calls, 0);
  const corrected = flow.applyCorrection('seller-correction', 'selling price is 50k');
  assert.match(corrected.message, /50,000/);
  assert.equal(calls, 0);
  const saved = await flow.handle('seller-correction', 'CONFIRM');
  assert.equal(saved.saved, true);
  assert.equal(saved.product.selling_price_ngn, 50000);
  assert.equal(calls, 1);
});

test('confirmed edits and stock additions use their dedicated API operations', async () => {
  const calls = [];
  const flow = new ListFlow({ productsApi: {
    update: async (id, change) => { calls.push(['update', id, change]); return { id, ...change }; },
    addStock: async (id, quantity) => { calls.push(['stock', id, quantity]); return { id, quantity }; },
  } });
  flow.proposeEdit('edit', { product_name: 'heels', field: 'selling_price', new_value: 50000 }, 'English', { productId: 'p1' });
  assert.equal((await flow.handle('edit', 'CONFIRM')).saved, true);
  flow.proposeAddStock('stock', { product_name: 'heels', quantity: 5 }, 'English', { productId: 'p1' });
  assert.equal((await flow.handle('stock', 'CONFIRM')).saved, true);
  assert.deepEqual(calls.map((item) => item[0]), ['update', 'stock']);
});

test('flyer failure retries once without rolling back the saved listing', async () => {
  let attempts = 0;
  const flow = new ListFlow({ productsApi: {
    create: async (input) => ({ ...input, id: 'p1', name: input.product_name, catalog_url: 'https://shop.example/p/1' }),
    createFlyer: async () => { attempts += 1; throw new Error('offline'); },
  } });
  flow.propose('flyer', entities, 'English', [], { photoUrls: [] });
  const result = await flow.handle('flyer', 'CONFIRM');
  assert.equal(result.saved, true);
  assert.equal(attempts, 2);
  assert.equal(result.flyer.status, 'pending');
  assert.match(result.messages.join(' '), /flyer is delayed/i);
});

test('SET_FLOOR_PRICE reads back and persists only after explicit confirmation', async () => {
  const calls = [];
  const flow = new ListFlow({ productsApi: { update: async (id, change) => { calls.push([id, change]); return { id, ...change }; } } });
  const proposed = flow.proposeFloor('floor', { product_name: 'heels', floor_price_ngn: 32000, negotiation_enabled: true, max_counter_offers: 1 }, 'English', { productId: 'p1' });
  assert.equal(proposed.saved, false);
  assert.match(proposed.message, /32,000.*1 counter/i);
  assert.equal(calls.length, 0);
  const saved = await flow.handle('floor', 'CONFIRM');
  assert.equal(saved.saved, true);
  assert.deepEqual(calls[0], ['p1', { floor_price_ngn: 32000, negotiation_enabled: true, max_counter_offers: 1 }]);
});

test('no bargain disables negotiation with a null floor after confirmation', async () => {
  const calls = [];
  const flow = new ListFlow({ productsApi: { update: async (id, change) => { calls.push(change); return { id, ...change }; } } });
  const proposed = flow.proposeFloor('none', { product_name: 'heels', floor_price_ngn: null, negotiation_enabled: false, max_counter_offers: 2 }, 'Nigerian Pidgin', { productId: 'p1' });
  assert.match(proposed.message, /no bargain/i);
  await flow.handle('none', 'CONFIRM');
  assert.equal(calls[0].negotiation_enabled, false);
  assert.equal(calls[0].floor_price_ngn, null);
});
