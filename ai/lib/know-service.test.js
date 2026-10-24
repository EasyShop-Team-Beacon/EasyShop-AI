'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { EasyShopAiService } = require('./service');
const { fallbackClassify } = require('./nlu');

function service(knowApi = {}) {
  return new EasyShopAiService({
    productsApi: {},
    knowApi,
    classify: async (text, { context }) => fallbackClassify(text, context),
  });
}

test('RECORD_SALE reads back and invokes Backend only after Yes', async () => {
  const calls = [];
  const ai = service({ recordSale: async (payload) => { calls.push(payload); return { id: 'sale-1' }; } });
  const proposal = await ai.handleText({ messageId: '1', sellerId: 'seller', text: 'I just sold two bags for 70k' });
  assert.equal(proposal.saved, false);
  assert.match(proposal.message, /N70,000/);
  assert.equal(calls.length, 0);
  const saved = await ai.handleText({ messageId: '2', sellerId: 'seller', text: 'Yes' });
  assert.equal(saved.saved, true);
  assert.equal(calls.length, 1);
});

test('DAILY_REPORT routes immediately without confirmation and renders Backend values', async () => {
  const ai = service({ getDailyReport: async () => ({ date: '24 Oct 2026', sales: 70000, count: 2, profit: 22000, items: 'heels (2)', debts: 'none', warnings: '' }) });
  const result = await ai.handleText({ messageId: '3', sellerId: 'seller', text: 'How market be today?' });
  assert.equal(result.query, true);
  assert.equal(result.pendingIntent, undefined);
  assert.match(result.message, /Profit after cost: N22,000/);
});

test('pending price context gates approval', async () => {
  const ai = service();
  const approved = await ai.handleText({ messageId: '4', sellerId: 'seller', text: 'Yes', context: { pendingPriceSuggestion: true, priceSuggestionId: 'suggestion-1' } });
  assert.equal(approved.nlu.intent, 'APPROVE_PRICE_CHANGE');
  assert.equal(approved.payload.suggestion_id, 'suggestion-1');
});
