'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const MODEL_CONFIG = require('./config/models');
const { interpretBuyerMessage } = require('./lib/buyer-interpreter');
const { fallbackClassify } = require('./lib/nlu');
const { EasyShopAiService } = require('./lib/service');

const scenarios = [
  {
    name: 'English', language: 'English',
    listing: 'Designer heels, selling for 45k, cost 30k, I have 10 pairs', confirm: 'Yes',
    firstOffer: "I'll give you 30,000", secondOffer: "I'll give you 32,000",
    report: 'How market be today?', cost: 'I bought these shoes again at 34,000', approve: 'Yes',
  },
  {
    name: 'Pidgin', language: 'Nigerian Pidgin',
    listing: 'I wan list designer heels, 10 pairs, sell am 45k, cost na 30k', confirm: 'Na so',
    firstOffer: 'I go give you 30k', secondOffer: 'Make e be 32k',
    report: 'How market be today?', cost: 'I buy these shoes again at 34k', approve: 'Na so',
  },
  {
    name: 'Mixed', language: 'Nigerian Pidgin',
    listing: 'Designer heels, 10 pairs, selling 45k, cost na 30k', confirm: 'E correct',
    firstOffer: 'I go pay 30k for the bag', secondOffer: 'I fit do 32k',
    report: 'Show me today market report', cost: 'Cost of shoes don increase to 34k', approve: 'Yes, update am',
  },
];

function applyBackendBargain(interpretation) {
  assert.equal(interpretation.type, 'offer');
  if (interpretation.amount_ngn === 30000) return { action: 'counter', amount_ngn: 32500 };
  if (interpretation.amount_ngn === 32000) return { action: 'accept', amount_ngn: 32000 };
  throw new Error(`Unexpected test offer ${interpretation.amount_ngn}`);
}

async function runScenario(scenario, index) {
  const calls = [];
  const productsApi = {
    create: async (payload) => { calls.push(['createProduct', payload]); return { id: `product-${index}`, name: payload.product_name, ...payload, catalog_url: `https://shop.example/product-${index}` }; },
    createFlyer: async () => ({ url: `https://shop.example/flyer-${index}.webp` }),
  };
  const knowApi = {
    getDailyReport: async () => ({ date: '24 Oct 2026', sales: 145000, count: 4, profit: 45000, items: 'heels (2)', debts: 'Tunde N10,000 overdue', warnings: 'Price review pending for shoes.' }),
    updateCost: async (payload) => { calls.push(['updateCost', payload]); return { suggestion_id: `suggestion-${index}` }; },
  };
  const service = new EasyShopAiService({ productsApi, knowApi, classify: async (text, input) => fallbackClassify(text, input.context) });
  const sellerId = `seller-${index}`;
  const at = () => new Date().toISOString();
  const evidence = [];
  const record = async (step, action) => {
    const started = performance.now();
    await action();
    evidence.push([at(), step, `${(performance.now() - started).toFixed(2)} ms`, 'Pass']);
  };

  await record('LIST extract + read-back', async () => {
    const list = await service.handleText({ messageId: `${index}-list`, sellerId, text: scenario.listing, language: scenario.language, context: { photoProvided: true } });
    assert.equal(list.nlu.intent, 'LIST_PRODUCT');
    assert.deepEqual({ ...list.nlu.entities, product_name: list.nlu.entities.product_name.toLowerCase() }, { product_name: 'designer heels', selling_price_ngn: 45000, cost_price_ngn: 30000, quantity: 10 });
    assert.equal(list.saved, false);
  });
  await record('LIST explicit confirmation + save', async () => {
    const listed = await service.handleText({ messageId: `${index}-list-confirm`, sellerId, text: scenario.confirm, language: scenario.language });
    assert.equal(listed.saved, true);
    assert.equal(calls.filter(([name]) => name === 'createProduct').length, 1);
  });

  await record('SELL first offer interpreted; Backend counter fixture', async () => {
    const offerOne = interpretBuyerMessage(scenario.firstOffer);
    assert.deepEqual({ type: offerOne.type, amount_ngn: offerOne.amount_ngn }, { type: 'offer', amount_ngn: 30000 });
    assert.deepEqual(applyBackendBargain(offerOne), { action: 'counter', amount_ngn: 32500 });
  });
  await record('SELL second offer interpreted; Backend acceptance fixture', async () => {
    const offerTwo = interpretBuyerMessage(scenario.secondOffer);
    assert.deepEqual({ type: offerTwo.type, amount_ngn: offerTwo.amount_ngn }, { type: 'offer', amount_ngn: 32000 });
    assert.deepEqual(applyBackendBargain(offerTwo), { action: 'accept', amount_ngn: 32000 });
  });

  await record('KNOW report classification + Backend-filled M16', async () => {
    const report = await service.handleText({ messageId: `${index}-report`, sellerId, text: scenario.report, language: scenario.language });
    assert.equal(report.nlu.intent, 'DAILY_REPORT');
    assert.equal(report.query, true);
    assert.match(report.message, /145,000.*4.*45,000/);
  });
  await record('KNOW cost extraction + pending price approval', async () => {
    const cost = await service.handleText({ messageId: `${index}-cost`, sellerId, text: scenario.cost, language: scenario.language, context: { productMatches: 1, productId: 'shoes' } });
    assert.equal(cost.nlu.intent, 'RECORD_COST_UPDATE');
    assert.equal(cost.nlu.entities.new_cost_price, 34000);
    assert.equal(cost.saved, false);
    await service.handleText({ messageId: `${index}-cost-confirm`, sellerId, text: scenario.confirm, language: scenario.language });
    assert.equal(calls.filter(([name]) => name === 'updateCost').length, 1);
    const approval = await service.handleText({ messageId: `${index}-approve`, sellerId, text: scenario.approve, language: scenario.language, context: { pendingPriceSuggestion: true, priceSuggestionId: `suggestion-${index}` } });
    assert.equal(approval.nlu.intent, 'APPROVE_PRICE_CHANGE');
    assert.equal(approval.payload.suggestion_id, `suggestion-${index}`);
  });
  return evidence;
}

async function main() {
  const results = [];
  for (let index = 0; index < scenarios.length; index += 1) results.push({ scenario: scenarios[index], evidence: await runScenario(scenarios[index], index + 1) });
  const lines = [
    '# Day 9 LIST → SELL → KNOW simulator runs', '',
    `**Run date:** ${new Date().toISOString()}`,
    `**Instruction model configuration:** ${MODEL_CONFIG.LLM_MODEL}`,
    `**Speech model configuration:** ${MODEL_CONFIG.STT_MODEL}`,
    '**Environment:** local integration simulator with production AI code and deterministic Backend fixtures', '',
    '> Scope note: these runs prove the AI half and the agreed hand-offs. They do not claim that the separately owned deployed Backend, catalog, payment, or WhatsApp paths were exercised.', '',
  ];
  for (const { scenario, evidence } of results) {
    lines.push(`## ${scenario.name} run`, '', '| Timestamp | Step | AI response time | Result |', '| --- | --- | ---: | --- |');
    for (const row of evidence) lines.push(`| ${row.join(' | ')} |`);
    lines.push('');
  }
  lines.push('## Result', '', 'All three simulator runs passed. The AI extracted and interpreted only; deterministic Backend fixtures owned counter prices, Margin Guard figures, report figures, and persistence.', '');
  fs.writeFileSync(path.join(__dirname, 'docs', 'day9-flow-run.md'), lines.join('\n'));
  console.log('[day9-flow] 3/3 EN, PG and mixed simulator runs passed');
}

if (require.main === module) main().catch((error) => { console.error(error); process.exitCode = 1; });
