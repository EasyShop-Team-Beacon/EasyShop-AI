'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { fallbackClassify } = require('./lib/nlu');
const { interpretDisputeReport } = require('./lib/dispute-interpreter');
const { renderMessage } = require('./lib/messages');

function parseCsv(csvText) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < csvText.length; index += 1) {
    const character = csvText[index];
    const next = csvText[index + 1];
    if (character === '"' && quoted && next === '"') { field += '"'; index += 1; }
    else if (character === '"') quoted = !quoted;
    else if (character === ',' && !quoted) { row.push(field); field = ''; }
    else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && next === '\n') index += 1;
      row.push(field);
      if (row.some(Boolean)) rows.push(row);
      row = []; field = '';
    } else field += character;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function load(file) {
  const [headers, ...rows] = parseCsv(fs.readFileSync(file, 'utf8'));
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ''])));
}

const files = ['english-messages.csv', 'pidgin-messages.csv'].map((name) => path.join(__dirname, 'golden-set', name));
const cases = files.flatMap(load).filter((row) => /^(?:EN|PG)-T2-/.test(row.id));
const results = [];

for (const row of cases) {
  const expected = JSON.parse(row.entities);
  let actual;
  if (expected.type === 'dispute_report') actual = interpretDisputeReport(row.text);
  else if (row.intent === 'MARK_DISPATCHED') {
    const nlu = fallbackClassify(row.text);
    actual = { intent: nlu.intent, entities: nlu.entities };
  } else {
    actual = interpretDisputeReport(row.text) ?? { intent: fallbackClassify(row.text).intent, entities: {} };
  }
  const expectedResult = expected.type === 'dispute_report' ? expected : { intent: row.intent, entities: expected };
  const passed = JSON.stringify(actual) === JSON.stringify(expectedResult);
  results.push({ id: row.id, text: row.text, expected: expectedResult, actual, passed });
}

for (const result of results) {
  console.log(JSON.stringify(result));
  assert.equal(result.passed, true, result.id);
}

const copyCases = [
  ['M11', 'English', { id: '1043' }, "Payment received for #1043. Please dispatch the order, then say 'dispatched #1043'."],
  ['M11', 'Nigerian Pidgin', { id: '1043' }, "Payment don enter for #1043. Abeg send the order, then talk 'dispatched #1043'."],
  ['M12', 'English', { id: '1043', code: '7251' }, 'Order #1043 confirmed. Your delivery code is 7251. Give it to the rider only when you are happy with the item.'],
  ['M12', 'Nigerian Pidgin', { id: '1043', code: '7251' }, 'Order #1043 don confirm. Your delivery code na 7251. Give the rider only when you don see the item and e good.'],
  ['M13', 'English', { id: '1043', net: 35000 }, 'Order #1043 delivered ☑ Payout of N35,000 released (test mode).'],
  ['M13', 'Nigerian Pidgin', { id: '1043', net: 35000 }, 'Order #1043 don reach ☑ Payout of N35,000 don release (test mode).'],
];
for (const [code, language, data, expected] of copyCases) assert.equal(renderMessage(code, data, language), expected);

console.log(JSON.stringify({
  summary: true,
  goldenSetPassed: results.filter((result) => result.passed).length,
  goldenSetTotal: results.length,
  copyPassed: copyCases.length,
  copyTotal: copyCases.length,
  providerCalls: 0,
  providerTokens: 0,
}));
