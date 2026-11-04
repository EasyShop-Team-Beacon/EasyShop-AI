'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { interpretBuyerMessage, publicBuyerJson } = require('./lib/buyer-interpreter');

const SETTINGS = Object.freeze({ listed: 35000, floor: 32000, maxCounters: 2 });
const CASES = Object.freeze([
  { id: 1, messages: ['I offer 30k'], expected: [{ type: 'counter', amount_ngn: 32500 }] },
  { id: 2, messages: ['I offer 32k'], expected: [{ type: 'accept', amount_ngn: 32000, order_created: true }] },
  { id: 3, messages: ['I offer 30k', 'I offer 31k'], expected: [{ type: 'counter', amount_ngn: 32500 }, { type: 'counter', amount_ngn: 32000 }] },
  { id: 4, messages: ['I offer 30k', 'I offer 31k', 'I offer 31,500'], expected: [{ type: 'counter', amount_ngn: 32500 }, { type: 'counter', amount_ngn: 32000 }, { type: 'escalate' }] },
  { id: 5, messages: ['I offer 40k'], expected: [{ type: 'accept', amount_ngn: 35000, order_created: true }] },
]);

// Test-only PRD reference oracle. Production AI never imports or executes this rule.
function prdReferenceStep(offer, countersMade, settings = SETTINGS) {
  if (offer >= settings.floor) return { action: { type: 'accept', amount_ngn: Math.min(offer, settings.listed), order_created: true }, countersMade };
  if (countersMade < settings.maxCounters) {
    const first = Math.min(settings.listed, Math.ceil((settings.floor * 1.015) / 500) * 500);
    const amount = countersMade === 0 ? first : settings.floor;
    return { action: { type: 'counter', amount_ngn: amount }, countersMade: countersMade + 1 };
  }
  return { action: { type: 'escalate' }, countersMade };
}

function executeCase(item) {
  let countersMade = 0;
  const steps = item.messages.map((message) => {
    const interpreted = publicBuyerJson(interpretBuyerMessage(message));
    assert.equal(interpreted.type, 'offer');
    const backend = prdReferenceStep(interpreted.amount_ngn, countersMade);
    countersMade = backend.countersMade;
    return { message, interpreted, backend_action: backend.action };
  });
  assert.deepEqual(steps.map((step) => step.backend_action), item.expected);
  return steps;
}

for (const item of CASES) test(`PRD 17.8 case ${item.id} reproduces exactly`, () => executeCase(item));

function writeReport() {
  const rows = CASES.map((item) => ({ item, steps: executeCase(item) }));
  const lines = [
    '# PRD 17.8 worked test cases', '',
    `**Run:** ${new Date().toISOString()}`,
    '**Settings:** listed N35,000; floor N32,000; max counters 2.',
    '**Result:** 5/5 cases reproduced exactly against the isolated PRD reference oracle.', '',
    'The production AI code only produces the interpretation column. The test-only oracle reproduces Backend’s documented rule so the complete expected sequence can be checked without placing bargaining calculations in the AI runtime.', '',
    '| Case | Buyer message | AI output | Expected Backend action | Result |',
    '| ---: | --- | --- | --- | --- |',
  ];
  for (const { item, steps } of rows) for (const step of steps) lines.push(`| ${item.id} | ${step.message} | \`${JSON.stringify(step.interpreted)}\` | \`${JSON.stringify(step.backend_action)}\` | Pass |`);
  lines.push('', '## Ownership verification', '',
    '- AI receives raw buyer text plus safe context and returns only offer, accept, or unknown.',
    '- Backend owns floor/max-counter access, `ceil500`, counter selection, M6–M9 delivery, escalation, and order creation.',
    '- `BARGAIN_FIRST_STEP_PCT` and `BARGAIN_ROUND_UNIT` remain Backend configuration.',
    '- Live Backend endpoint confirmation is an external integration gate and remains pending.', '');
  fs.writeFileSync(path.join(__dirname, 'docs', 'bargain-test-cases.md'), lines.join('\n'));
  console.log('[bargain-cases] passed=5/5');
}

if (require.main === module && !process.env.NODE_TEST_CONTEXT) writeReport();

module.exports = { CASES, SETTINGS, executeCase, prdReferenceStep };
