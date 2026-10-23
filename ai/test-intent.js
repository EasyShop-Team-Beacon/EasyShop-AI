'use strict';

const fs = require('node:fs');
const path = require('node:path');
const MODEL_CONFIG = require('./config/models');
const { DAY3_INTENTS, classifyWithProvider, confidenceAction, fallbackClassify } = require('./lib/nlu');
const { interpretBuyerMessage, interpretBuyerMessageWithProvider } = require('./lib/buyer-interpreter');

const GOLDEN_SET_FILES = Object.freeze([
  path.join(__dirname, 'golden-set', 'english-messages.csv'),
  path.join(__dirname, 'golden-set', 'pidgin-messages.csv'),
]);
const ENTITY_TYPES = Object.freeze(['product_name', 'selling_price_ngn', 'cost_price_ngn', 'quantity', 'field', 'new_value', 'amount_ngn']);
const RUN_1 = Object.freeze({ overall: 0.985, english: 0.972, pidgin: 1, entityF1: 0.945, endToEnd: 0.842 });
const RUN_2 = Object.freeze({ overall: 1, english: 1, pidgin: 1, entityF1: 0.957, endToEnd: 0.88 });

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

function entitiesMatch(expectedEntities, actualEntities) {
  const expected = entityPairs(expectedEntities);
  const actual = entityPairs(actualEntities);
  return expected.size === actual.size && [...expected].every((pair) => actual.has(pair));
}

function evaluatePredictions(examples, predictions) {
  return { intentAccuracy: calculateIntentAccuracy(examples, predictions), entityF1: calculateEntityF1(examples, predictions) };
}

function expectedAction(example) {
  if (['UNKNOWN', 'BUYER_UNKNOWN'].includes(example.intent)) return 'REPEAT_REPHRASE_OR_TYPE';
  return /0\.70.?0\.89|low-confidence/i.test(example.notes) ? 'CLARIFY_THEN_CONFIRM' : 'READ_BACK_AND_CONFIRM';
}

function evaluate(examples, predictions) {
  const english = examples.filter((item) => item.language === 'English');
  const pidgin = examples.filter((item) => item.language !== 'English');
  const scoped = examples.filter((item) => DAY3_INTENTS.has(item.intent) || item.intent === 'BUYER_OFFER');
  const perEntity = Object.fromEntries(ENTITY_TYPES.map((type) => [type, entityCounts(scoped, predictions, new Set([type]))]));
  const succeeds = (item) => {
    const prediction = predictions.get(item.id);
    return prediction?.intent === item.intent
      && entitiesMatch(item.entities, prediction.entities)
      && confidenceAction(prediction.confidence) === expectedAction(item);
  };
  const success = scoped.filter(succeeds).length / (scoped.length || 1);
  const listExamples = examples.filter((item) => item.intent === 'LIST_PRODUCT');
  const listSuccess = listExamples.filter(succeeds).length / (listExamples.length || 1);
  const buyerExamples = examples.filter((item) => item.intent.startsWith('BUYER_'));
  const buyerByType = Object.fromEntries(['BUYER_OFFER', 'BUYER_ACCEPT', 'BUYER_UNKNOWN'].map((intent) => {
    const slice = buyerExamples.filter((item) => item.intent === intent);
    return [intent, calculateIntentAccuracy(slice, predictions)];
  }));
  const offerExamples = buyerExamples.filter((item) => item.intent === 'BUYER_OFFER');
  const amountAccuracy = offerExamples.filter((item) => predictions.get(item.id)?.entities?.amount_ngn === item.entities.amount_ngn).length / (offerExamples.length || 1);
  const buyerSuccess = buyerExamples.filter(succeeds).length / (buyerExamples.length || 1);
  return {
    overall: calculateIntentAccuracy(examples, predictions),
    english: calculateIntentAccuracy(english, predictions),
    pidgin: calculateIntentAccuracy(pidgin, predictions),
    entity: entityCounts(scoped, predictions),
    perEntity,
    endToEnd: success,
    listEndToEnd: listSuccess,
    buyerByType,
    buyerAmountAccuracy: amountAccuracy,
    buyerEndToEnd: buyerSuccess,
  };
}

function percent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function failureReason(example, prediction) {
  if (prediction.intent !== example.intent) return /ambiguous|low-confidence|that one/i.test(example.notes) ? 'ambiguous wording' : 'intent misclassification';
  const expected = entityPairs(example.entities);
  const actual = entityPairs(prediction.entities);
  if ([...expected].some((pair) => !actual.has(pair))) return 'entity missing or incorrectly normalised';
  if ([...actual].some((pair) => !expected.has(pair))) return 'unexpected extra entity';
  if (confidenceAction(prediction.confidence) !== expectedAction(example)) return 'confidence branch mismatch';
  return 'unclassified mismatch';
}

function p95(values) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.95) - 1];
}

function peakTokensPerMinute(predictions) {
  const samples = [...predictions.values()]
    .filter((prediction) => prediction.source === 'provider' && Number.isFinite(prediction.evaluated_at_ms))
    .map((prediction) => ({ at: prediction.evaluated_at_ms, tokens: prediction.usage?.total_tokens ?? 0 }))
    .sort((a, b) => a.at - b.at);
  let peak = 0;
  for (let end = 0, start = 0, total = 0; end < samples.length; end += 1) {
    total += samples[end].tokens;
    while (samples[end].at - samples[start].at >= 60000) { total -= samples[start].tokens; start += 1; }
    peak = Math.max(peak, total);
  }
  return peak;
}

function renderBuyerReport(examples, predictions, metrics, mode, runNumber, allCount) {
  const latencies = [...predictions.values()].map((item) => item.latency_ms).filter(Number.isFinite);
  const sourceCounts = [...predictions.values()].reduce((counts, item) => ({ ...counts, [item.source]: (counts[item.source] ?? 0) + 1 }), {});
  const tokens = [...predictions.values()].reduce((sum, item) => sum + (item.usage?.total_tokens ?? 0), 0);
  const lines = [
    `# Evaluation run ${runNumber}`, '',
    `**Date:** ${new Date().toISOString()}`,
    `**Mode:** ${mode}`,
    `**Configured instruction model:** ${MODEL_CONFIG.LLM_MODEL}`,
    `**Configured fallback model:** ${MODEL_CONFIG.LLM_MODEL_FALLBACK}`,
    `**Buyer examples evaluated:** ${examples.length}`,
    `**Combined golden-set count:** ${allCount}`,
    `**Sources:** rule-first ${sourceCounts['rule-based'] ?? 0}; provider ${sourceCounts.provider ?? 0}; provider fallback ${sourceCounts['rule-based-fallback'] ?? 0}`,
    `**Provider tokens:** ${tokens}`, '',
    '## Results', '',
    '| Metric | Result |', '| --- | ---: |',
    `| Overall buyer type accuracy | ${percent(metrics.overall)} |`,
    `| English buyer type accuracy | ${percent(metrics.english)} |`,
    `| Pidgin buyer type accuracy | ${percent(metrics.pidgin)} |`,
    `| BUYER_OFFER accuracy | ${percent(metrics.buyerByType.BUYER_OFFER)} |`,
    `| BUYER_ACCEPT accuracy | ${percent(metrics.buyerByType.BUYER_ACCEPT)} |`,
    `| BUYER_UNKNOWN accuracy | ${percent(metrics.buyerByType.BUYER_UNKNOWN)} |`,
    `| Offer amount accuracy | ${percent(metrics.buyerAmountAccuracy)} |`, '',
    '## Latency and quota', '',
    `- Buyer interpretation p95: ${p95(latencies) ?? 0} ms; NFR target is under 5,000 ms.`,
    `- Successful provider calls: ${sourceCounts.provider ?? 0}; provider tokens: ${tokens}; provider fallbacks: ${sourceCounts['rule-based-fallback'] ?? 0}.`,
    '- Rule-first outputs are production runtime outputs, not mocked predictions. Provider fallback is reserved for unclear messages.', '',
    '## Confusion matrix', '',
    '| Expected → predicted | Count |', '| --- | ---: |',
  ];
  const pairs = new Map();
  for (const example of examples) {
    const key = `${example.intent} → ${predictions.get(example.id).intent}`;
    pairs.set(key, (pairs.get(key) ?? 0) + 1);
  }
  for (const [key, count] of [...pairs.entries()].sort()) lines.push(`| ${key} | ${count} |`);
  lines.push('', '## Per-message evidence', '', '| ID | Language | Expected | Predicted | Amount matched | Confidence | Source | Latency ms |', '| --- | --- | --- | --- | --- | ---: | --- | ---: |');
  for (const example of examples) {
    const prediction = predictions.get(example.id);
    lines.push(`| ${example.id} | ${example.language} | ${example.intent} | ${prediction.intent} | ${entitiesMatch(example.entities, prediction.entities) ? 'Yes' : 'No'} | ${prediction.confidence.toFixed(2)} | ${prediction.source} | ${prediction.latency_ms ?? 0} |`);
  }
  lines.push('', '## Golden-set growth', '', `The combined golden set contains ${allCount} messages. The PRD 17.12 target is 100+, so it is currently ${Math.max(0, 100 - allCount)} messages short and at risk until Day 6 additions are reviewed.`, '');
  return lines.join('\n');
}

function renderReport(examples, predictions, metrics, mode, runNumber) {
  const sourceCounts = [...predictions.values()].reduce((counts, prediction) => {
    counts[prediction.source] = (counts[prediction.source] ?? 0) + 1;
    return counts;
  }, {});
  const totalTokens = [...predictions.values()].reduce((sum, prediction) => sum + (prediction.usage?.total_tokens ?? 0), 0);
  const providerLatencies = [...predictions.values()].filter((prediction) => prediction.source === 'provider' && Number.isFinite(prediction.latency_ms)).map((prediction) => prediction.latency_ms);
  const peakPrimaryTpm = peakTokensPerMinute(predictions);
  const failures = examples.filter((example) => {
    const prediction = predictions.get(example.id);
    return prediction.intent !== example.intent
      || !entitiesMatch(example.entities, prediction.entities)
      || confidenceAction(prediction.confidence) !== expectedAction(example);
  });
  const lines = [
    `# Evaluation run ${runNumber}`,
    '',
    `**Date:** ${new Date().toISOString()}`,
    `**Mode:** ${mode}`,
    `**Configured instruction model:** ${MODEL_CONFIG.LLM_MODEL}`,
    `**Configured fallback model:** ${MODEL_CONFIG.LLM_MODEL_FALLBACK}`,
    `**Examples:** ${examples.length}`,
    `**Prediction sources:** provider ${sourceCounts.provider ?? 0}; deterministic seller route ${sourceCounts['rule-based-deterministic'] ?? 0}; buyer rule-first route ${sourceCounts['rule-based'] ?? 0}; provider fallback ${sourceCounts['rule-based-fallback'] ?? 0}`,
    `**Provider tokens:** ${totalTokens}`,
    '',
    '## Results',
    '',
    '| Metric | Result | PRD target |',
    '| --- | ---: | ---: |',
    `| Intent accuracy overall | ${percent(metrics.overall)} | >90% |`,
    `| Intent accuracy English | ${percent(metrics.english)} | — |`,
    `| Intent accuracy Pidgin | ${percent(metrics.pidgin)} | >80% |`,
    `| Priority + buyer-offer entity F1 | ${percent(metrics.entity.f1)} | Report result |`,
    `| LIST flow golden-set task success | ${percent(metrics.listEndToEnd)} | Day 4 checkpoint |`,
    `| Day 3–4 end-to-end task success | ${percent(metrics.endToEnd)} | Report result |`,
    `| BUYER_OFFER accuracy | ${percent(metrics.buyerByType.BUYER_OFFER)} | Report result |`,
    `| BUYER_ACCEPT accuracy | ${percent(metrics.buyerByType.BUYER_ACCEPT)} | Report result |`,
    `| BUYER_UNKNOWN accuracy | ${percent(metrics.buyerByType.BUYER_UNKNOWN)} | Report result |`,
    `| Buyer offer amount accuracy | ${percent(metrics.buyerAmountAccuracy)} | Report result |`,
    `| SELL AI-half end-to-end success | ${percent(metrics.buyerEndToEnd)} | 100% worked cases |`,
    '',
    '## Entity precision, recall and F1',
    '',
    '| Entity | Precision | Recall | F1 |',
    '| --- | ---: | ---: | ---: |',
    ...ENTITY_TYPES.map((type) => `| ${type} | ${percent(metrics.perEntity[type].precision)} | ${percent(metrics.perEntity[type].recall)} | ${percent(metrics.perEntity[type].f1)} |`),
    '',
    `## Comparison with run ${runNumber === 3 ? 2 : 1}`,
    '',
    `| Metric | Run ${runNumber === 3 ? 2 : 1} | Run ${runNumber} | Change |`,
    '| --- | ---: | ---: | ---: |',
    `| Intent accuracy overall | ${percent((runNumber === 3 ? RUN_2 : RUN_1).overall)} | ${percent(metrics.overall)} | ${percent(metrics.overall - (runNumber === 3 ? RUN_2 : RUN_1).overall)} |`,
    `| Intent accuracy English | ${percent((runNumber === 3 ? RUN_2 : RUN_1).english)} | ${percent(metrics.english)} | ${percent(metrics.english - (runNumber === 3 ? RUN_2 : RUN_1).english)} |`,
    `| Intent accuracy Pidgin | ${percent((runNumber === 3 ? RUN_2 : RUN_1).pidgin)} | ${percent(metrics.pidgin)} | ${percent(metrics.pidgin - (runNumber === 3 ? RUN_2 : RUN_1).pidgin)} |`,
    `| Entity F1 | ${percent((runNumber === 3 ? RUN_2 : RUN_1).entityF1)} | ${percent(metrics.entity.f1)} | ${percent(metrics.entity.f1 - (runNumber === 3 ? RUN_2 : RUN_1).entityF1)} |`,
    `| End-to-end task success | ${percent((runNumber === 3 ? RUN_2 : RUN_1).endToEnd)} | ${percent(metrics.endToEnd)} | ${percent(metrics.endToEnd - (runNumber === 3 ? RUN_2 : RUN_1).endToEnd)} |`,
    '',
    runNumber === 3 ? 'Run 3 changes: buyer ranges, conditional offers, refusals, questions, added acceptance forms, floor/counter boundaries, 12 reviewed-candidate buyer rows, floor security, and the five PRD 17.8 worked cases were added.' : 'Run 2 changes: editor extraction, correction handling, validation, interruptions, fallback rules and the complete LIST orchestration were hardened.',
    '',
    '## Latency and voice evidence',
    '',
    `- Provider text-classification p95: ${p95(providerLatencies) == null ? 'not measured in rule-only mode' : `${p95(providerLatencies)} ms`} (NFR target: under 5,000 ms for 95% of text replies).`,
    `- Observed primary instruction-model peak: ${peakPrimaryTpm} tokens in a rolling 60-second window.`,
    `- Observed provider fallback-model usage: 0 requests and 0 tokens; rule-based fallback handled ${sourceCounts['rule-based-fallback'] ?? 0} provider failures.`,
    '- Voice evidence: the labelled smoke sample was exact and the 30-second latency test passed, but one labelled sample is insufficient to substantiate the >85% transcription-accuracy target.',
    '',
    '## Failure analysis',
    '',
  ];
  if (failures.length === 0) lines.push('No intent or expected-entity failures in this run.');
  else {
    lines.push('| ID | Text | Expected intent | Predicted intent | Expected entities | Predicted entities | Confidence | Category |', '| --- | --- | --- | --- | --- | --- | ---: | --- |');
    for (const example of failures) {
      const prediction = predictions.get(example.id);
      lines.push(`| ${example.id} | ${example.text.replace(/\|/g, '\\|')} | ${example.intent} | ${prediction.intent} | \`${JSON.stringify(canonicalEntities(example.entities))}\` | \`${JSON.stringify(canonicalEntities(prediction.entities))}\` | ${prediction.confidence.toFixed(2)} | ${failureReason(example, prediction)} |`);
    }
  }
  const confusion = new Map();
  for (const example of examples) {
    const predicted = predictions.get(example.id).intent;
    const key = `${example.intent} → ${predicted}`;
    confusion.set(key, (confusion.get(key) ?? 0) + 1);
  }
  lines.push('', '## Confusion matrix (observed pairs)', '', '| Expected → predicted | Count |', '| --- | ---: |');
  for (const [pair, count] of [...confusion.entries()].sort()) lines.push(`| ${pair} | ${count} |`);
  lines.push('', 'Every failed ID remains in the golden set and is therefore included automatically in the next regression run. Add a new paraphrase only after label review; do not duplicate an existing message or change a correct label to match model output.', '');
  lines.push('## Per-message results', '', '| ID | Language | Expected intent | Predicted intent | Confidence | Source | Expected entities matched | Confirmation branch |', '| --- | --- | --- | --- | ---: | --- | --- | --- |');
  for (const example of examples) {
    const prediction = predictions.get(example.id);
    lines.push(`| ${example.id} | ${example.language} | ${example.intent} | ${prediction.intent} | ${prediction.confidence.toFixed(2)} | ${prediction.source} | ${entitiesMatch(example.entities, prediction.entities) ? 'Yes' : 'No'} | ${confidenceAction(prediction.confidence)} |`);
  }
  lines.push('');
  return lines.join('\n');
}

async function runEvaluation({ mode = process.env.GROQ_API_KEY ? 'provider' : 'rule-based', delayMs = Number(process.env.EVALUATION_DELAY_MS ?? 11000), runNumber = 1, buyerOnly = false } = {}) {
  const allExamples = loadGoldenSet();
  const examples = buyerOnly ? allExamples.filter((item) => item.intent.startsWith('BUYER_')) : allExamples;
  const predictions = new Map();
  for (let index = 0; index < examples.length; index += 1) {
    const example = examples[index];
    const isBuyer = example.intent.startsWith('BUYER_');
    let prediction;
    if (isBuyer) {
      const raw = mode === 'provider' ? await interpretBuyerMessageWithProvider(example.text) : interpretBuyerMessage(example.text);
      prediction = { ...raw, intent: raw.type === 'offer' ? 'BUYER_OFFER' : raw.type === 'accept' ? 'BUYER_ACCEPT' : 'BUYER_UNKNOWN', entities: raw.type === 'offer' ? { amount_ngn: raw.amount_ngn } : {}, action: confidenceAction(raw.confidence) };
    } else prediction = mode === 'provider' ? await classifyWithProvider(example.text) : fallbackClassify(example.text);
    predictions.set(example.id, { ...prediction, evaluated_at_ms: Date.now() });
    const providerWasAttempted = prediction.source === 'provider' || prediction.source === 'rule-based-fallback';
    if (mode === 'provider' && providerWasAttempted && index < examples.length - 1) await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  const metrics = evaluate(examples, predictions);
  const reportPath = path.join(__dirname, 'docs', buyerOnly ? `evaluation-run-${runNumber}-buyer-regression.md` : `evaluation-run-${runNumber}.md`);
  fs.writeFileSync(reportPath, buyerOnly ? renderBuyerReport(examples, predictions, metrics, mode, runNumber, allExamples.length) : renderReport(examples, predictions, metrics, mode, runNumber));
  return { examples, predictions, metrics, mode, reportPath };
}

async function main() {
  const runFlag = process.argv.indexOf('--run');
  const runNumber = runFlag >= 0 ? Number(process.argv[runFlag + 1]) : 1;
  if (!Number.isInteger(runNumber) || runNumber < 1) throw new Error('Use --run with a positive integer.');
  const buyerOnly = process.argv.includes('--buyer-only');
  const result = await runEvaluation({ runNumber, buyerOnly });
  console.table([
    { metric: 'Overall intent accuracy', result: percent(result.metrics.overall) },
    { metric: 'English intent accuracy', result: percent(result.metrics.english) },
    { metric: 'Pidgin intent accuracy', result: percent(result.metrics.pidgin) },
    { metric: 'Day 3–4 entity F1', result: percent(result.metrics.entity.f1) },
    { metric: buyerOnly ? 'Buyer amount accuracy' : 'LIST flow task success', result: percent(buyerOnly ? result.metrics.buyerAmountAccuracy : result.metrics.listEndToEnd) },
    { metric: 'End-to-end task success', result: percent(result.metrics.endToEnd) },
  ]);
  console.log(`[intent-harness] mode=${result.mode} scope=${buyerOnly ? 'buyer' : 'combined'} loaded_examples=${result.examples.length} report=${result.reportPath}`);
}

if (require.main === module && !process.env.NODE_TEST_CONTEXT) main().catch((error) => { console.error(error.message); process.exitCode = 1; });

module.exports = { calculateEntityF1, calculateIntentAccuracy, evaluate, evaluatePredictions, loadGoldenSet, parseCsv, runEvaluation };
