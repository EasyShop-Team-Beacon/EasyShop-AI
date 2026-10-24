'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { interpretBuyerMessage } = require('./lib/buyer-interpreter');
const { fallbackClassify } = require('./lib/nlu');
const { EasyShopAiService } = require('./lib/service');

function createService() {
  const calls = [];
  const productsApi = {
    create: async (payload) => { calls.push(['create', payload]); return { id: 'p1', name: payload.product_name, ...payload, catalog_url: 'https://shop.example/p1' }; },
    update: async (id, payload) => { calls.push(['update', id, payload]); return { id, ...payload }; },
    addStock: async (id, quantity) => { calls.push(['addStock', id, quantity]); return { id, quantity }; },
  };
  const knowApi = {
    recordSale: async (payload) => { calls.push(['sale', payload]); return { id: 's1' }; },
    recordExpense: async (payload) => { calls.push(['expense', payload]); return { id: 'e1' }; },
    updateCost: async (payload) => { calls.push(['cost', payload]); return { id: 'c1' }; },
    getDailyReport: async () => ({ date: '24 Oct 2026', sales: 10000, count: 1, profit: 4000, items: 'none', debts: 'none', warnings: '' }),
    getStock: async (product) => ({ product, quantity: 5 }),
  };
  const settingsApi = { setTargetMargin: async (margin) => { calls.push(['margin', margin]); return { target_margin_percent: margin }; } };
  return { service: new EasyShopAiService({ productsApi, knowApi, settingsApi, classify: async (text, input) => fallbackClassify(text, input.context) }), calls };
}

async function confirmedCase({ intent, text, context = {}, expectedCall }) {
  const { service, calls } = createService();
  const proposal = await service.handleText({ messageId: `${intent}-1`, sellerId: intent, text, context });
  assert.equal(proposal.nlu.intent, intent);
  assert.equal(proposal.saved, false);
  assert.match(proposal.message, /yes or no/i);
  assert.equal(calls.length, 0);
  const saved = await service.handleText({ messageId: `${intent}-2`, sellerId: intent, text: 'Yes' });
  assert.equal(saved.saved, true);
  assert.equal(calls[0][0], expectedCall);
}

async function main() {
  const rows = [];
  const pass = (intent, message, evidence) => rows.push([intent, message, evidence, 'Pass']);

  await confirmedCase({ intent: 'LIST_PRODUCT', text: 'Designer heels, selling for 45k, cost 30k, I have 10 pairs', context: { photoProvided: true }, expectedCall: 'create' });
  pass('LIST_PRODUCT', 'Designer heels, selling for 45k, cost 30k, I have 10 pairs', 'Extract → read-back → Yes → product API');
  await confirmedCase({ intent: 'EDIT_PRODUCT', text: 'Change the price of the heels to 50k', context: { productMatches: 1, productId: 'p1' }, expectedCall: 'update' });
  pass('EDIT_PRODUCT', 'Change the price of the heels to 50k', 'Extract → read-back → Yes → update API');
  await confirmedCase({ intent: 'ADD_STOCK', text: 'Add 5 more heels', context: { productMatches: 1, productId: 'p1' }, expectedCall: 'addStock' });
  pass('ADD_STOCK', 'Add 5 more heels', 'Extract → read-back → Yes → stock API');
  await confirmedCase({ intent: 'HIDE_PRODUCT', text: 'Hide the old leather belt from my catalogue', context: { productMatches: 1, productId: 'p1' }, expectedCall: 'update' });
  pass('HIDE_PRODUCT', 'Hide the old leather belt from my catalogue', 'Extract → read-back → Yes → hidden status');
  await confirmedCase({ intent: 'SET_FLOOR_PRICE', text: 'Lowest price for the heels na 32k', context: { productMatches: 1, productId: 'p1', sellingPrice: 45000 }, expectedCall: 'update' });
  pass('SET_FLOOR_PRICE', 'Lowest price for the heels na 32k', 'Extract → read-back → Yes → bargain setting');
  await confirmedCase({ intent: 'SET_TARGET_MARGIN', text: 'Make my target margin 35 percent', expectedCall: 'margin' });
  pass('SET_TARGET_MARGIN', 'Make my target margin 35 percent', 'Extract → read-back → Yes → settings API');
  await confirmedCase({ intent: 'RECORD_SALE', text: 'I just sold two bags for 70k', expectedCall: 'sale' });
  pass('RECORD_SALE', 'I just sold two bags for 70k', 'Extract → read-back → Yes → sales API');
  await confirmedCase({ intent: 'RECORD_EXPENSE', text: 'I spent 5k on transport today', expectedCall: 'expense' });
  pass('RECORD_EXPENSE', 'I spent 5k on transport today', 'Extract → read-back → Yes → expenses API');
  await confirmedCase({ intent: 'RECORD_COST_UPDATE', text: 'I bought these shoes again at 34,000', expectedCall: 'cost' });
  pass('RECORD_COST_UPDATE', 'I bought these shoes again at 34,000', 'Extract → read-back → Yes → cost API');

  {
    const { service } = createService();
    const report = await service.handleText({ messageId: 'report', sellerId: 'query', text: 'How market be today?' });
    assert.equal(report.nlu.intent, 'DAILY_REPORT'); assert.equal(report.query, true); assert.match(report.message, /10,000/);
    pass('DAILY_REPORT', 'How market be today?', 'Classify → direct report query; no confirmation');
    const stock = await service.handleText({ messageId: 'stock', sellerId: 'query', text: 'How many heels remain?' });
    assert.equal(stock.nlu.intent, 'STOCK_QUERY'); assert.equal(stock.query, true);
    pass('STOCK_QUERY', 'How many heels remain?', 'Extract → direct stock query; no confirmation');
    const approve = await service.handleText({ messageId: 'approve', sellerId: 'query', text: 'Yes, update am', context: { pendingPriceSuggestion: true, priceSuggestionId: 'sg1' } });
    assert.equal(approve.nlu.intent, 'APPROVE_PRICE_CHANGE'); assert.equal(approve.payload.suggestion_id, 'sg1');
    pass('APPROVE_PRICE_CHANGE', 'Yes, update am', 'Pending context → approval payload only');
  }

  for (const [intent, text] of [['CONFIRM', 'Yes'], ['DENY', 'No'], ['CANCEL', 'Cancel am']]) {
    const { service } = createService();
    await service.handleText({ messageId: `${intent}-pending`, sellerId: intent, text: 'List heels, 2 pairs, selling 45k, cost 30k', context: { photoProvided: true } });
    const result = await service.handleText({ messageId: `${intent}-answer`, sellerId: intent, text });
    assert.ok(result.message || result.messages?.length); pass(intent, text, 'Pending-state branch returns approved template');
  }
  {
    const { service } = createService();
    const help = await service.handleText({ messageId: 'help', sellerId: 'help', text: 'Abeg help me' });
    assert.equal(help.nlu.intent, 'HELP'); assert.match(help.message, /list or edit product/i);
    pass('HELP', 'Abeg help me', 'Classify → approved capabilities template');
    const unknown = await service.handleText({ messageId: 'unknown', sellerId: 'unknown', text: 'Do that thing' });
    assert.equal(unknown.nlu.intent, 'UNKNOWN'); assert.ok(unknown.message);
    pass('UNKNOWN', 'Do that thing', 'Low confidence → safe repeat/type response');
  }

  for (const [intent, text, expected] of [
    ['BUYER_OFFER', "I'll give you 30,000", { type: 'offer', amount_ngn: 30000 }],
    ['BUYER_ACCEPT', 'Yes, I accept', { type: 'accept' }],
    ['BUYER_UNKNOWN', 'Do you deliver to Abuja?', { type: 'unknown' }],
  ]) {
    const actual = interpretBuyerMessage(text);
    assert.equal(actual.type, expected.type);
    if (expected.amount_ngn) assert.equal(actual.amount_ngn, expected.amount_ngn);
    pass(intent, text, 'Buyer interpreter structured output');
  }

  const lines = ['# Day 9 Tier 1 intent matrix', '', `**Run date:** ${new Date().toISOString()}`, '', '| Intent | Message | End-to-end evidence | Result |', '| --- | --- | --- | --- |'];
  for (const row of rows) lines.push(`| ${row.join(' | ')} |`);
  lines.push('', `Result: ${rows.length}/${rows.length} Tier 1 matrix cases passed. Every record-changing seller intent required a read-back and explicit confirmation.`, '');
  fs.writeFileSync(path.join(__dirname, 'docs', 'day9-intent-matrix.md'), lines.join('\n'));
  console.log(`[day9-tier1] ${rows.length}/${rows.length} cases passed`);
}

if (require.main === module) main().catch((error) => { console.error(error); process.exitCode = 1; });
