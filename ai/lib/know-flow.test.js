'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { KnowFlow } = require('./know-flow');

test('record intents wait for explicit confirmation before calling Backend', async () => {
  const calls = [];
  const flow = new KnowFlow({ knowApi: { recordSale: async (payload) => { calls.push(payload); return { id: 'sale-1' }; } } });
  const proposal = flow.propose('seller-1', 'RECORD_SALE', { product_name: 'bags', quantity: 2, total_amount: 70000 });
  assert.equal(proposal.saved, false);
  assert.equal(calls.length, 0);
  const confirmed = await flow.confirm('seller-1', 'CONFIRM');
  assert.equal(confirmed.saved, true);
  assert.equal(confirmed.backendAction, 'POST /api/v1/sales');
  assert.equal(calls.length, 1);
});

test('denial never saves a pending KNOW record', async () => {
  let calls = 0;
  const flow = new KnowFlow({ knowApi: { recordExpense: async () => { calls += 1; } } });
  flow.propose('seller-1', 'RECORD_EXPENSE', { amount: 5000, item: 'transport' });
  const denied = await flow.confirm('seller-1', 'DENY');
  assert.equal(denied.saved, false);
  assert.equal(calls, 0);
});

test('queries need no confirmation and report figures come only from Backend data', async () => {
  const flow = new KnowFlow({ knowApi: { getDailyReport: async () => ({ date: '24 Oct 2026', sales: 70000, count: 2, profit: 24000, items: 'heels (2)', debts: 'Tunde N10,000', warnings: '' }) } });
  const result = await flow.query('DAILY_REPORT', {}, 'Nigerian Pidgin');
  assert.equal(result.query, true);
  assert.equal(result.backendAction, 'GET /api/v1/reports/daily');
  assert.match(result.message, /Sales: N70,000 \(2\)/);
  assert.match(result.message, /We tin dey finish: heels \(2\)/);
});
