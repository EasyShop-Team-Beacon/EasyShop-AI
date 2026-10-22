'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { classifyWithProvider } = require('./lib/nlu');

const CASES = [
  ['LIST_PRODUCT', 'I wan list black heels, 10 pairs, selling price 45k, cost price 30k.', { product_name: 'black heels', selling_price_ngn: 45000, cost_price_ngn: 30000, quantity: 10 }],
  ['LIST_PRODUCT', 'Abeg list blue slippers, 8 pairs, sell am 12k, cost na 7k.', { product_name: 'blue slippers', selling_price_ngn: 12000, cost_price_ngn: 7000, quantity: 8 }],
  ['LIST_PRODUCT', 'List yellow polo, ten pieces, selling forty-five thousand, cost thirty thousand.', { product_name: 'yellow polo', selling_price_ngn: 45000, cost_price_ngn: 30000, quantity: 10 }],
  ['EDIT_PRODUCT', 'Change the price of the heels to 50k.', { product_name: 'heels', field: 'selling_price', new_value: 50000 }],
  ['EDIT_PRODUCT', 'Make the heels price 50k.', { product_name: 'heels', field: 'selling_price', new_value: 50000 }],
  ['EDIT_PRODUCT', 'Rename small tote bag to Mini Tote.', { product_name: 'small tote bag', field: 'name', new_value: 'Mini Tote' }],
  ['ADD_STOCK', 'Add 5 more heels.', { product_name: 'heels', quantity: 5 }],
  ['ADD_STOCK', 'Put 5 heels join stock.', { product_name: 'heels', quantity: 5 }],
  ['ADD_STOCK', 'I received ten more white shirts.', { product_name: 'white shirts', quantity: 10 }],
  ['CONFIRM', 'Yes.', { confirmation: true }],
  ['CONFIRM', 'Na so.', { confirmation: true }],
  ['CONFIRM', 'Yes, update am.', { confirmation: true }],
  ['DENY', 'No.', { confirmation: false }],
  ['DENY', 'No be so.', { confirmation: false }],
  ['DENY', 'E no correct.', { confirmation: false }],
  ['UNKNOWN', 'Do that thing.', {}],
  ['UNKNOWN', 'The other one.', {}],
  ['UNKNOWN', 'Blue sky yesterday.', {}],
];

function safeCell(value) {
  return String(value).replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function matchesExpected(expected, actual) {
  if (expected.intent !== actual.intent) return false;
  return Object.entries(expected.entities).every(([key, value]) => JSON.stringify(actual.entities?.[key]) === JSON.stringify(value));
}

async function main() {
  const results = [];
  for (let index = 0; index < CASES.length; index += 1) {
    const [prompt, text, entities] = CASES[index];
    const actual = await classifyWithProvider(text);
    const expected = { intent: prompt, entities };
    results.push({ prompt, text, expected, actual, passed: matchesExpected(expected, actual) });
    if (index < CASES.length - 1) await new Promise((resolve) => setTimeout(resolve, Number(process.env.EVALUATION_DELAY_MS ?? 2300)));
  }
  const lines = [
    '# Day 3 prompt tests',
    '',
    `**Run:** ${new Date().toISOString()}`,
    '',
    `**Result:** ${results.filter((item) => item.passed).length}/${results.length} passed`,
    '',
    '| Prompt | Test message | Expected JSON | Actual JSON | Source | Status |',
    '| --- | --- | --- | --- | --- | --- |',
    ...results.map((item) => `| ${item.prompt} | ${safeCell(item.text)} | \`${safeCell(JSON.stringify(item.expected))}\` | \`${safeCell(JSON.stringify({ intent: item.actual.intent, confidence: item.actual.confidence, entities: item.actual.entities }))}\` | ${item.actual.source} | ${item.passed ? 'Pass' : 'Fail'} |`),
    '',
    'Hard-fail review: outputs are parsed as JSON before use. Persistence remains downstream; numbers and prices are extracted from messages, never selected by the model. Any mismatch is fixed in prompt/runtime logic and added to the next regression run.',
    '',
  ];
  fs.writeFileSync(path.join(__dirname, 'prompts', 'prompt-tests.md'), lines.join('\n'));
  console.log(`[prompt-tests] cases=${results.length}`);
}

if (!process.env.NODE_TEST_CONTEXT) main().catch((error) => { console.error(error.message); process.exitCode = 1; });

module.exports = { CASES, matchesExpected };
