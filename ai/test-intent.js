'use strict';

const fs = require('node:fs');
const path = require('node:path');
const MODEL_CONFIG = require('./config/models');
const { DAY3_INTENTS, classifyWithProvider, confidenceAction, fallbackClassify } = require('./lib/nlu');

const GOLDEN_SET_FILES = Object.freeze([
  path.join(__dirname, 'golden-set', 'english-messages.csv'),
  path.join(__dirname, 'golden-set', 'pidgin-messages.csv'),
]);
const REPORT_PATH = path.join(__dirname, 'docs', 'evaluation-run-1.md');
const ENTITY_TYPES = Object.freeze(['product_name', 'selling_price_ngn', 'cost_price_ngn', 'quantity', 'field', 'new_value']);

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
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = []; field = '';
    } else field += character;
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  return rows;
}

function loadCsv(filePath) {
  const [headers, ...rows] = parseCsv(fs.readFileSync(filePath, 'utf8'));
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ''])));
}

function loadGoldenSet() {
  return GOLDEN_SET_FILES.flatMap(loadCsv).map((example) => ({ ...example, entities: JSON.parse(example.entities) }));
}

function canonicalEntities(entities) {
  const aliases = { product: 'product_name', product_reference: 'product_name' };
  return Object.fromEntries(Object.entries(entities ?? {}).map(([key, value]) => [aliases[key] ?? key, value]));
}

function entityPairs(entities, allowedTypes = null) {
  return new Set(Object.entries(canonicalEntities(entities)).filter(([key]) => !allowedTypes || allowedTypes.has(key)).map(([key, value]) => `${key}:${JSON.stringify(value)}`));
}

function calculateIntentAccuracy(examples, predictions) {
  if (examples.length === 0) return 0;
  return examples.filter((example) => predictions.get(example.id)?.intent === example.intent).length / examples.length;
}

function entityCounts(examples, predictions, allowedTypes = null) {
  let truePositive = 0;
  let falsePositive = 0;
  let falseNegative = 0;
  for (const example of examples) {
    const expected = entityPairs(example.entities, allowedTypes);
    const actual = entityPairs(predictions.get(example.id)?.entities, allowedTypes);
    for (const pair of actual) expected.has(pair) ? truePositive += 1 : falsePositive += 1;
    for (const pair of expected) if (!actual.has(pair)) falseNegative += 1;
  }
  const precision = truePositive / (truePositive + falsePositive || 1);
  const recall = truePositive / (truePositive + falseNegative || 1);
  return { precision, recall, f1: 2 * precision * recall / (precision + recall || 1), truePositive, falsePositive, falseNegative };
}

function calculateEntityF1(examples, predictions) {
  return entityCounts(examples, predictions).f1;
}

function evaluatePredictions(examples, predictions) {
  return { intentAccuracy: calculateIntentAccuracy(examples, predictions), entityF1: calculateEntityF1(examples, predictions) };
}

function expectedAction(example) {
  return /0\.70.?0\.89|low-confidence/i.test(example.notes) ? 'CLARIFY_THEN_CONFIRM' : 'READ_BACK_AND_CONFIRM';
}

function evaluate(examples, predictions) {
  const english = examples.filter((item) => item.language === 'English');
  const pidgin = examples.filter((item) => item.language !== 'English');
  const scoped = examples.filter((item) => DAY3_INTENTS.has(item.intent));
  const perEntity = Object.fromEntries(ENTITY_TYPES.map((type) => [type, entityCounts(scoped, predictions, new Set([type]))]));
  const success = scoped.filter((item) => {
    const prediction = predictions.get(item.id);
    return prediction?.intent === item.intent
      && entityPairs(item.entities).size === entityPairs(prediction.entities).size
      && [...entityPairs(item.entities)].every((pair) => entityPairs(prediction.entities).has(pair))
      && confidenceAction(prediction.confidence) === expectedAction(item);
  }).length / (scoped.length || 1);
  return {
    overall: calculateIntentAccuracy(examples, predictions),
    english: calculateIntentAccuracy(english, predictions),
    pidgin: calculateIntentAccuracy(pidgin, predictions),
    entity: entityCounts(scoped, predictions),
    perEntity,
    endToEnd: success,
  };
}

function percent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function failureReason(example, prediction) {
  if (prediction.intent !== example.intent) return 'intent mismatch';
  if ([...entityPairs(example.entities)].some((pair) => !entityPairs(prediction.entities).has(pair))) return 'entity missing or incorrectly normalised';
  if (confidenceAction(prediction.confidence) !== expectedAction(example)) return 'confidence branch mismatch';
  return 'unexpected extra entity';
}

function renderReport(examples, predictions, metrics, mode) {
  const sourceCounts = [...predictions.values()].reduce((counts, prediction) => {
    counts[prediction.source] = (counts[prediction.source] ?? 0) + 1;
    return counts;
  }, {});
  const totalTokens = [...predictions.values()].reduce((sum, prediction) => sum + (prediction.usage?.total_tokens ?? 0), 0);
  const failures = examples.filter((example) => {
    const prediction = predictions.get(example.id);
    return prediction.intent !== example.intent || [...entityPairs(example.entities)].some((pair) => !entityPairs(prediction.entities).has(pair));
  });
  const lines = [
    '# Evaluation run 1',
    '',
    `**Date:** ${new Date().toISOString()}`,
    `**Mode:** ${mode}`,
    `**Configured instruction model:** ${MODEL_CONFIG.LLM_MODEL}`,
    `**Configured fallback model:** ${MODEL_CONFIG.LLM_MODEL_FALLBACK}`,
    `**Examples:** ${examples.length}`,
    `**Prediction sources:** provider ${sourceCounts.provider ?? 0}; deterministic rule route ${sourceCounts['rule-based-deterministic'] ?? 0}; provider-error fallback ${sourceCounts['rule-based'] ?? 0}`,
    `**Provider tokens:** ${totalTokens}`,
    '',
    '## Results',
    '',
    '| Metric | Result | PRD target |',
    '| --- | ---: | ---: |',
    `| Intent accuracy overall | ${percent(metrics.overall)} | >90% |`,
    `| Intent accuracy English | ${percent(metrics.english)} | — |`,
    `| Intent accuracy Pidgin | ${percent(metrics.pidgin)} | >80% |`,
    `| Day 3 entity F1 | ${percent(metrics.entity.f1)} | Report baseline |`,
    `| Day 3 end-to-end task success | ${percent(metrics.endToEnd)} | Report baseline |`,
    '',
    '## Entity precision, recall and F1',
    '',
    '| Entity | Precision | Recall | F1 |',
    '| --- | ---: | ---: | ---: |',
    ...ENTITY_TYPES.map((type) => `| ${type} | ${percent(metrics.perEntity[type].precision)} | ${percent(metrics.perEntity[type].recall)} | ${percent(metrics.perEntity[type].f1)} |`),
    '',
    '## Failure analysis',
    '',
  ];
  if (failures.length === 0) lines.push('No intent or expected-entity failures in this run.');
  else {
    lines.push('| ID | Text | Expected | Predicted | Confidence | Reason |', '| --- | --- | --- | --- | ---: | --- |');
    for (const example of failures) {
      const prediction = predictions.get(example.id);
      lines.push(`| ${example.id} | ${example.text.replace(/\|/g, '\\|')} | ${example.intent} | ${prediction.intent} | ${prediction.confidence.toFixed(2)} | ${failureReason(example, prediction)} |`);
    }
  }
  lines.push('', 'Every failed ID remains in the golden set and is therefore included automatically in the next regression run. Add a new paraphrase only after label review; do not duplicate an existing message or change a correct label to match model output.', '');
  lines.push('## Per-message results', '', '| ID | Language | Expected intent | Predicted intent | Confidence | Source | Expected entities matched | Confirmation branch |', '| --- | --- | --- | --- | ---: | --- | --- | --- |');
  for (const example of examples) {
    const prediction = predictions.get(example.id);
    const expectedPairs = entityPairs(example.entities);
    const actualPairs = entityPairs(prediction.entities);
    const entitiesMatch = expectedPairs.size === actualPairs.size && [...expectedPairs].every((pair) => actualPairs.has(pair));
    lines.push(`| ${example.id} | ${example.language} | ${example.intent} | ${prediction.intent} | ${prediction.confidence.toFixed(2)} | ${prediction.source} | ${entitiesMatch ? 'Yes' : 'No'} | ${confidenceAction(prediction.confidence)} |`);
  }
  lines.push('');
  return lines.join('\n');
}

async function runEvaluation({ mode = process.env.GROQ_API_KEY ? 'provider' : 'rule-based', delayMs = Number(process.env.EVALUATION_DELAY_MS ?? 2100) } = {}) {
  const examples = loadGoldenSet();
  const predictions = new Map();
  for (let index = 0; index < examples.length; index += 1) {
    const example = examples[index];
    const prediction = mode === 'provider'
      ? await classifyWithProvider(example.text)
      : fallbackClassify(example.text);
    predictions.set(example.id, prediction);
    if (mode === 'provider' && index < examples.length - 1) await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  const metrics = evaluate(examples, predictions);
  fs.writeFileSync(REPORT_PATH, renderReport(examples, predictions, metrics, mode));
  return { examples, predictions, metrics, mode };
}

async function main() {
  const result = await runEvaluation();
  console.table([
    { metric: 'Overall intent accuracy', result: percent(result.metrics.overall) },
    { metric: 'English intent accuracy', result: percent(result.metrics.english) },
    { metric: 'Pidgin intent accuracy', result: percent(result.metrics.pidgin) },
    { metric: 'Day 3 entity F1', result: percent(result.metrics.entity.f1) },
    { metric: 'End-to-end task success', result: percent(result.metrics.endToEnd) },
  ]);
  console.log(`[intent-harness] mode=${result.mode} loaded_examples=${result.examples.length} report=${REPORT_PATH}`);
}

if (require.main === module && !process.env.NODE_TEST_CONTEXT) main().catch((error) => { console.error(error.message); process.exitCode = 1; });

module.exports = { calculateEntityF1, calculateIntentAccuracy, evaluate, evaluatePredictions, loadGoldenSet, parseCsv, runEvaluation };
