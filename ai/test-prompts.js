'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { classifyWithProvider } = require('./lib/nlu');

const CASES = [
  ['LIST_PRODUCT', 'I wan list black heels, 10 pairs, selling price 45k, cost price 30k.', { product_name: 'black heels', selling_price_ngn: 45000, cost_price_ngn: 30000, quantity: 10 }],
  ['LIST_PRODUCT', 'Abeg list blue slippers, 8 pairs, sell am 12k, cost na 7k.', { product_name: 'blue slippers', selling_price_ngn: 12000, cost_price_ngn: 7000, quantity: 8 }],
  ['LIST_PRODUCT', 'List yellow polo, ten pieces, selling forty-five thousand, cost thirty thousand.', { product_name: 'yellow polo', selling_price_ngn: 45000, cost_price_ngn: 30000, quantity: 10 }],
  ['LIST_PRODUCT', 'Designer heels, selling for 45k, cost 30k, I have 10 pairs.', { product_name: 'Designer heels', selling_price_ngn: 45000, cost_price_ngn: 30000, quantity: 10 }],
  ['EDIT_PRODUCT', 'Change the price of the heels to 50k.', { product_name: 'heels', field: 'selling_price', new_value: 50000 }],
  ['EDIT_PRODUCT', 'Make the heels price 50k.', { product_name: 'heels', field: 'selling_price', new_value: 50000 }],
  ['EDIT_PRODUCT', 'Rename small tote bag to Mini Tote.', { product_name: 'small tote bag', field: 'name', new_value: 'Mini Tote' }],
  ['EDIT_PRODUCT', 'Make red gown category be evening wear.', { product_name: 'red gown', field: 'category', new_value: 'evening wear' }],
  ['ADD_STOCK', 'Add 5 more heels.', { product_name: 'heels', quantity: 5 }],
  ['ADD_STOCK', 'Put 5 heels join stock.', { product_name: 'heels', quantity: 5 }],
  ['ADD_STOCK', 'I received ten more white shirts.', { product_name: 'white shirts', quantity: 10 }],
  ['ADD_STOCK', 'Put ten white shirts join stock.', { product_name: 'white shirts', quantity: 10 }],
  ['CONFIRM', 'Yes.', { confirmation: true }],
  ['CONFIRM', 'Na so.', { confirmation: true }],
  ['CONFIRM', 'Yes, update am.', { confirmation: true }],
  ['CONFIRM', 'E correct, go ahead.', { confirmation: true }],
  ['DENY', 'No.', { confirmation: false }],
  ['DENY', 'No be so.', { confirmation: false }],
  ['DENY', 'E no correct.', { confirmation: false }],
  ['DENY', 'Na lie, no save am.', { confirmation: false }],
  ['UNKNOWN', 'Do that thing.', {}],
  ['UNKNOWN', 'The other one.', {}],
  ['UNKNOWN', 'Blue sky yesterday.', {}],
  ['UNKNOWN', 'Wetin be the one?', {}],
];

function safeCell(value) {
  return String(value).replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function matchesExpected(expected, actual) {
  if (expected.intent !== actual.intent) return false;
  const actualEntries = Object.entries(actual.entities ?? {});
  return actualEntries.length === Object.keys(expected.entities).length
    && Object.entries(expected.entities).every(([key, value]) => JSON.stringify(actual.entities?.[key]) === JSON.stringify(value));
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
  const sourceCounts = results.reduce((counts, item) => {
    counts[item.actual.source] = (counts[item.actual.source] ?? 0) + 1;
    return counts;
  }, {});
  const totalTokens = results.reduce((sum, item) => sum + (item.actual.usage?.total_tokens ?? 0), 0);
  const lines = [
    '# Day 4 prompt tests',
    '',
    `**Run:** ${new Date().toISOString()}`,
    '',
    `**Result:** ${results.filter((item) => item.passed).length}/${results.length} passed`,
    `**Sources:** provider ${sourceCounts.provider ?? 0}; deterministic rules ${sourceCounts['rule-based-deterministic'] ?? 0}; provider-error fallback ${sourceCounts['rule-based'] ?? 0}`,
    `**Provider tokens:** ${totalTokens}`,
    '',
    '| Prompt | Test message | Expected JSON | Actual JSON | Source | Status |',
    '| --- | --- | --- | --- | --- | --- |',
    ...results.map((item) => `| ${item.prompt} | ${safeCell(item.text)} | \`${safeCell(JSON.stringify(item.expected))}\` | \`${safeCell(JSON.stringify({ intent: item.actual.intent, confidence: item.actual.confidence, entities: item.actual.entities }))}\` | ${item.actual.source} | ${item.passed ? 'Pass' : 'Fail'} |`),
    '',
    'Hard-fail review: outputs are parsed as JSON before use. Persistence remains downstream; numbers and prices are extracted from messages, never selected by the model. Any mismatch is fixed in prompt/runtime logic and added to the next regression run.',
    '',
    'Day 4 hardening note: the runtime prompt now names all supported EDIT_PRODUCT fields, gives explicit Pidgin distinctions, and normalises provider field aliases. No prompt may emit prose, save records, reveal private prices, or invent values.',
    '',
  ];
  fs.writeFileSync(path.join(__dirname, 'prompts', 'prompt-tests.md'), lines.join('\n'));
  console.log(`[prompt-tests] cases=${results.length}`);
}

if (require.main === module && !process.env.NODE_TEST_CONTEXT) main().catch((error) => { console.error(error.message); process.exitCode = 1; });

module.exports = { CASES, matchesExpected };
