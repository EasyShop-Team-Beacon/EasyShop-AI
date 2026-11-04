'use strict';

const assert = require('node:assert/strict');
const { classifyWithProvider } = require('./lib/nlu');

const cases = [
  ['RECORD_SALE','I just sold two bags for 70k',{product_name:'bags',quantity:2,total_amount:70000},{}],
  ['RECORD_SALE','Sold three shoes for 45,000 to Tunde',{product_name:'shoes',quantity:3,total_amount:45000,customer:'Tunde'},{}],
  ['RECORD_SALE','Sold 2 bags at 35k each',{product_name:'bags',quantity:2,total_amount:70000},{}],
  ['RECORD_EXPENSE','I spent 5k on transport today',{amount:5000,item:'transport'},{}],
  ['RECORD_EXPENSE','I don spend 5k for transport',{amount:5000,item:'transport'},{}],
  ['RECORD_EXPENSE','Spent 10k',{amount:10000},{}],
  ['RECORD_COST_UPDATE','I bought these shoes again at 34,000',{product_name:'shoes',new_cost_price:34000},{}],
  ['RECORD_COST_UPDATE','I restock 20 bags at 12k each',{product_name:'bags',new_cost_price:12000,quantity:20},{}],
  ['RECORD_COST_UPDATE','Cost of heels don increase to 32k',{product_name:'heels',new_cost_price:32000},{}],
  ['STOCK_QUERY','How many heels remain?',{product_name:'heels'},{}],
  ['STOCK_QUERY','Wetin remain?',{},{}],
  ['STOCK_QUERY','Do I still have bags?',{product_name:'bags'},{}],
  ['DAILY_REPORT','How market be today?',{},{}],
  ['DAILY_REPORT','Market report',{},{}],
  ['DAILY_REPORT',"Show me today's numbers",{},{}],
  ['APPROVE_PRICE_CHANGE','Yes, update am',{confirmation:true},{pendingPriceSuggestion:true}],
  ['APPROVE_PRICE_CHANGE','Yes',{confirmation:true},{pendingPriceSuggestion:true}],
  ['CONFIRM','Yes',{confirmation:true},{pendingPriceSuggestion:false}],
];

function exact(expected, actual) {
  return Object.keys(expected).every((key) => JSON.stringify(actual[key]) === JSON.stringify(expected[key]));
}

async function main() {
  const delayMs = Number(process.env.PROMPT_TEST_DELAY_MS ?? 2500);
  const results = [];
  for (let index = 0; index < cases.length; index += 1) {
    const [intent, message, entities, context] = cases[index];
    const actual = await classifyWithProvider(message, { context });
    const passed = actual.intent === intent && exact(entities, actual.entities);
    results.push({ prompt: intent, message, expected: { intent, entities }, actual: { intent: actual.intent, confidence: actual.confidence, entities: actual.entities }, source: actual.source, latency_ms: actual.latency_ms ?? 0, tokens: actual.usage?.total_tokens ?? 0, passed });
    if (index < cases.length - 1 && actual.source === 'provider') await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  for (const result of results) console.log(JSON.stringify(result));
  const passed = results.filter((item) => item.passed).length;
  console.log(JSON.stringify({ summary: true, passed, total: results.length, providerCalls: results.filter((item) => item.source === 'provider').length, providerTokens: results.reduce((sum, item) => sum + item.tokens, 0) }));
  assert.equal(passed, results.length);
}

if (require.main === module) main().catch((error) => { console.error(error.message); process.exitCode = 1; });

module.exports = { cases };
