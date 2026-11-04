'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { interpretBuyerMessageWithProvider, publicBuyerJson } = require('./lib/buyer-interpreter');
const { classifyWithProvider } = require('./lib/nlu');

const CASES = [
  ['BUYER_OFFER', "I'll give you 30,000", { type: 'offer', amount_ngn: 30000 }],
  ['BUYER_OFFER', 'Make e be 30k', { type: 'offer', amount_ngn: 30000 }],
  ['BUYER_OFFER', 'I go pay 32,500 for the bag', { type: 'offer', amount_ngn: 32500 }],
  ['BUYER_OFFER', 'Between 30 and 32k', { type: 'offer', amount_ngn: 30000 }],
  ['BUYER_OFFER', "I'll pay 30k if you deliver", { type: 'offer', amount_ngn: 30000 }],
  ['BUYER_OFFER', '30k? Never', { type: 'unknown' }],
  ['BUYER_ACCEPT', 'I accept', { type: 'accept' }],
  ['BUYER_ACCEPT', 'I gree', { type: 'accept' }],
  ['BUYER_ACCEPT', 'Yes, I gree', { type: 'accept' }],
  ['BUYER_ACCEPT', 'Sold', { type: 'accept' }],
  ['BUYER_ACCEPT', 'No wahala', { type: 'accept' }],
  ['BUYER_ACCEPT', 'Maybe', { type: 'unknown' }],
  ['BUYER_UNKNOWN', 'Do you deliver to Abuja?', { type: 'unknown' }],
  ['BUYER_UNKNOWN', 'Reduce am small', { type: 'unknown' }],
  ['BUYER_UNKNOWN', '30k or 32k', { type: 'unknown' }],
  ['BUYER_UNKNOWN', 'Is this still available?', { type: 'unknown' }],
  ['BUYER_UNKNOWN', 'Hello seller', { type: 'unknown' }],
  ['BUYER_UNKNOWN', 'Maybe', { type: 'unknown' }],
  ['SET_FLOOR_PRICE', 'Lowest price for the heels na 32k', { intent: 'SET_FLOOR_PRICE', entities: { product_name: 'heels', floor_price_ngn: 32000, negotiation_enabled: true, max_counter_offers: 2 } }],
  ['SET_FLOOR_PRICE', 'For the bag, my last price na 30k. Only one counter', { intent: 'SET_FLOOR_PRICE', entities: { product_name: 'bag', floor_price_ngn: 30000, negotiation_enabled: true, max_counter_offers: 1 } }],
  ['SET_FLOOR_PRICE', 'No bargain for the heels', { intent: 'SET_FLOOR_PRICE', entities: { product_name: 'heels', floor_price_ngn: null, negotiation_enabled: false, max_counter_offers: 2 } }],
  ['SET_FLOOR_PRICE', 'My last price for the bag na thirty-two thousand', { intent: 'SET_FLOOR_PRICE', entities: { product_name: 'bag', floor_price_ngn: 32000, negotiation_enabled: true, max_counter_offers: 2 } }],
  ['SET_FLOOR_PRICE', 'My last price for the bag na 30k. Three counters', { intent: 'SET_FLOOR_PRICE', entities: { product_name: 'bag', floor_price_ngn: 30000, negotiation_enabled: true, max_counter_offers: 3 } }],
];

function subset(expected, actual) {
  if (expected.type && expected.type !== actual.type) return false;
  if (expected.intent && expected.intent !== actual.intent) return false;
  const expectedEntities = expected.entities ?? expected;
  const actualEntities = actual.entities ?? actual;
  return Object.entries(expectedEntities).filter(([key]) => !['type', 'intent'].includes(key)).every(([key, value]) => JSON.stringify(actualEntities[key]) === JSON.stringify(value));
}

async function main() {
  const results = [];
  for (const [prompt, message, expected] of CASES) {
    const raw = prompt === 'SET_FLOOR_PRICE' ? await classifyWithProvider(message, { context: { productMatches: 1, sellingPrice: 45000 } }) : await interpretBuyerMessageWithProvider(message);
    const actual = prompt === 'SET_FLOOR_PRICE' ? { intent: raw.intent, entities: raw.entities } : publicBuyerJson(raw);
    results.push({ prompt, message, expected, actual, passed: subset(expected, actual), source: raw.source, usage: raw.usage });
    if (raw.source === 'provider') await new Promise((resolve) => setTimeout(resolve, Number(process.env.EVALUATION_DELAY_MS ?? 9000)));
  }
  const file = path.join(__dirname, 'prompts', 'prompt-tests.md');
  const providerCalls = results.filter((item) => item.source === 'provider').length;
  const providerTokens = results.reduce((sum, item) => sum + (item.usage?.total_tokens ?? 0), 0);
  const lines = [
    '', '## Day 6 prompt tests', '',
    `**Run:** ${new Date().toISOString()}`, '',
    `**Result:** ${results.filter((item) => item.passed).length}/${results.length} passed`, '',
    `**Provider usage:** ${providerCalls} calls; ${providerTokens} tokens`, '',
    '| Prompt | Message | Expected JSON | Actual JSON | Source | Result |',
    '| --- | --- | --- | --- | --- | --- |',
    ...results.map((item) => `| ${item.prompt} | ${item.message.replace(/\|/g, '\\|')} | \`${JSON.stringify(item.expected)}\` | \`${JSON.stringify(item.actual)}\` | ${item.source} | ${item.passed ? 'Pass' : 'Fail'} |`),
    '',
    'Fix note: Day 6 added range and conditional-offer handling, clear refusal/question handling, new acceptance forms, explicit `my last price` routing, and an allow-listing sanitizer. No provider output can add a floor, cost, counter, maximum-counter value, reply, or decided price.', '',
  ];
  const existing = fs.readFileSync(file, 'utf8').split(/\n## Day [56] prompt tests/)[0].trimEnd();
  fs.writeFileSync(file, `${existing}\n${lines.join('\n')}`);
  console.log(`[day5-prompt-tests] passed=${results.filter((item) => item.passed).length}/${results.length} provider_calls=${providerCalls} provider_tokens=${providerTokens}`);
  if (results.some((item) => !item.passed)) process.exitCode = 1;
}

if (require.main === module && !process.env.NODE_TEST_CONTEXT) main().catch((error) => { console.error(error.message); process.exitCode = 1; });

module.exports = { CASES, subset };
