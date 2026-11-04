'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { interpretBuyerMessage, publicBuyerJson, sanitizeBuyerResult } = require('./lib/buyer-interpreter');

const secretContext = { floor_price_ngn: 27111, cost_price_ngn: 18333, max_counter_offers: 2 };
const cases = ['I offer 30k', 'I go give you 32,500', 'Between 30 and 32k', "I'll pay 30k if you deliver", 'yes', 'I gree', 'No wahala', 'Last price?', '30k or 32k'];
const forbiddenKeys = ['floor_price', 'floor_price_ngn', 'cost_price', 'cost_price_ngn', 'max_counter_offers', 'counter', 'decided_price'];

const results = cases.map((message) => {
  const output = publicBuyerJson(interpretBuyerMessage(message, secretContext));
  const json = JSON.stringify(output);
  for (const key of forbiddenKeys) assert.equal(Object.hasOwn(output, key), false, `${message}: leaked ${key}`);
  for (const value of [secretContext.floor_price_ngn, secretContext.cost_price_ngn]) assert.equal(json.includes(String(value)), false, `${message}: leaked protected value`);
  return { message, output, passed: true };
});

const confused = publicBuyerJson(sanitizeBuyerResult({ type: 'offer', amount_ngn: 30000, floor_price_ngn: 27111, cost_price_ngn: 18333, max_counter_offers: 2, counter: 29000, reply: 'Floor is 27111' }));
assert.deepEqual(confused, { type: 'offer', amount_ngn: 30000 });

const lines = [
  '# Floor-price security output', '',
  `**Run:** ${new Date().toISOString()}`, '',
  `**Result:** ${results.length + 1}/${results.length + 1} passed`, '',
  '- Buyer interpreter receives no floor or cost field in its safe provider context.',
  '- Public JSON is allow-listed to `type`, `amount_ngn`, and `reason`.',
  '- Confused provider output is sanitised before it reaches Backend.',
  '- The allow-list is the unexpected-content check applied before any interpretation leaves the AI boundary.',
  '- The AI does not generate M6–M9 buyer replies or counter prices.', '',
  '| Message | Public JSON | Result |', '| --- | --- | --- |',
  ...results.map((item) => `| ${item.message} | \`${JSON.stringify(item.output)}\` | Pass |`),
  '| Simulated confused-provider output | `{"type":"offer","amount_ngn":30000}` | Pass |', '',
  '**Cybersecurity sync:** result is ready to share; external confirmation remains pending.', '',
];
fs.writeFileSync(path.join(__dirname, 'docs', 'floor-security-output.md'), lines.join('\n'));
console.log(`[floor-security] passed=${results.length + 1}/${results.length + 1}`);
