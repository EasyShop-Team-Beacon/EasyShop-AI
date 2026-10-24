'use strict';

const { loadGoldenSet } = require('./test-intent');
const { fallbackClassify } = require('./lib/nlu');

const rows = loadGoldenSet().filter((row) => /-T2B-/.test(row.id));
let intentCorrect = 0;
let entityCorrect = 0;
const failures = [];

function normalize(value) {
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, normalize(item)]));
  return typeof value === 'string' ? value.toLowerCase() : value;
}

for (const row of rows) {
  const result = fallbackClassify(row.text, { now: '2026-10-24T10:00:00Z' });
  const intentPass = result.intent === row.intent;
  const entityPass = JSON.stringify(normalize(result.entities)) === JSON.stringify(normalize(row.entities));
  if (intentPass) intentCorrect += 1;
  if (entityPass) entityCorrect += 1;
  if (!intentPass || !entityPass) failures.push({ id: row.id, text: row.text, expected: { intent: row.intent, entities: row.entities }, actual: { intent: result.intent, entities: result.entities } });
}

const languages = Object.fromEntries(['English', 'Nigerian Pidgin'].map((language) => {
  const subset = rows.filter((row) => row.language === language);
  const correct = subset.filter((row) => fallbackClassify(row.text, { now: '2026-10-24T10:00:00Z' }).intent === row.intent).length;
  return [language, { correct, total: subset.length, accuracy: correct / subset.length }];
}));

console.log(JSON.stringify({ total: rows.length, intentCorrect, intentAccuracy: intentCorrect / rows.length, entityExactCorrect: entityCorrect, entityExactAccuracy: entityCorrect / rows.length, languages, failures }, null, 2));
if (failures.length) process.exitCode = 1;
