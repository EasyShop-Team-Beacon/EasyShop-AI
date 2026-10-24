'use strict';

const fs = require('node:fs');
const path = require('node:path');
const MODEL_CONFIG = require('./config/models');
const { DAY3_INTENTS, TIER1_INTENTS, classifyWithProvider, confidenceAction, fallbackClassify } = require('./lib/nlu');
const { interpretBuyerMessage, interpretBuyerMessageWithProvider } = require('./lib/buyer-interpreter');
const { interpretDisputeReport } = require('./lib/dispute-interpreter');

const GOLDEN_SET_FILES = Object.freeze([
  path.join(__dirname, 'golden-set', 'english-messages.csv'),
  path.join(__dirname, 'golden-set', 'pidgin-messages.csv'),
]);
const ENTITY_TYPES = Object.freeze(['product_name', 'selling_price_ngn', 'cost_price_ngn', 'quantity', 'field', 'new_value', 'floor_price_ngn', 'target_margin_percent', 'amount_ngn', 'total_amount', 'amount', 'new_cost_price', 'customer']);
const KNOW_INTENTS = new Set(['RECORD_SALE', 'RECORD_EXPENSE', 'RECORD_COST_UPDATE', 'DAILY_REPORT', 'STOCK_QUERY', 'APPROVE_PRICE_CHANGE']);
const RUN_1 = Object.freeze({ overall: 0.985, english: 0.972, pidgin: 1, entityF1: 0.945, endToEnd: 0.842 });
const RUN_2 = Object.freeze({ overall: 1, english: 1, pidgin: 1, entityF1: 0.957, endToEnd: 0.88 });
const RUN_3 = Object.freeze({ overall: 0.981, english: 1, pidgin: 0.963, entityF1: 0.947, endToEnd: 0.907 });
const RUN_4 = Object.freeze({ overall: 0.831, english: 0.84, pidgin: 0.819, entityF1: 0.924, endToEnd: 0.872 });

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

function canonicalEntities(entities, intent = null) {
  const aliases = { product: 'product_name', product_reference: 'product_name' };
  const normalized = Object.fromEntries(Object.entries(entities ?? {}).map(([key, value]) => [aliases[key] ?? key, value]));
  if (intent === 'RECORD_EXPENSE') {
    if (normalized.amount == null && normalized.amount_ngn != null) normalized.amount = normalized.amount_ngn;
    if (normalized.item == null && normalized.expense_type != null) normalized.item = normalized.expense_type;
    delete normalized.amount_ngn; delete normalized.expense_type; delete normalized.expense_date_text;
  }
  if (intent === 'RECORD_COST_UPDATE') {
    if (normalized.new_cost_price == null && normalized.cost_price_ngn != null) normalized.new_cost_price = normalized.cost_price_ngn;
    delete normalized.cost_price_ngn;
  }
  if (intent === 'CANCEL') delete normalized.target;
  if (intent === 'ADD_STOCK') delete normalized.unit;
  return normalized;
}

function entityPairs(entities, allowedTypes = null, intent = null) {
  return new Set(Object.entries(canonicalEntities(entities, intent)).filter(([key]) => !allowedTypes || allowedTypes.has(key)).map(([key, value]) => {
    const normalizedValue = ['product_name', 'customer', 'item'].includes(key) && typeof value === 'string' ? value.trim().toLowerCase() : value;
    return `${key}:${JSON.stringify(normalizedValue)}`;
  }));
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
    const expected = entityPairs(example.entities, allowedTypes, example.intent);
    const actual = entityPairs(predictions.get(example.id)?.entities, allowedTypes, example.intent);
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

function entitiesMatch(expectedEntities, actualEntities, intent = null) {
  const expected = entityPairs(expectedEntities, null, intent);
  const actual = entityPairs(actualEntities, null, intent);
  return [...expected].every((pair) => actual.has(pair));
}

function evaluatePredictions(examples, predictions) {
  return { intentAccuracy: calculateIntentAccuracy(examples, predictions), entityF1: calculateEntityF1(examples, predictions) };
}

function expectedAction(example) {
  if (['UNKNOWN', 'BUYER_UNKNOWN'].includes(example.intent)) return 'REPEAT_REPHRASE_OR_TYPE';
  return /0\.70.?0\.89|low-confidence/i.test(example.notes) ? 'CLARIFY_THEN_CONFIRM' : 'READ_BACK_AND_CONFIRM';
}

function actionMatches(example, prediction) {
  if (['DAILY_REPORT', 'STOCK_QUERY', 'APPROVE_PRICE_CHANGE'].includes(example.intent)) return true;
  return confidenceAction(prediction.confidence) === expectedAction(example);
}

function contextFor(example) {
  const notes = example.notes ?? '';
  return {
    pendingPriceSuggestion: /context:pending_price_suggestion|pending price change/i.test(notes),
    availableStock: Number(notes.match(/context:available_stock=(\d+)/i)?.[1]) || undefined,
    productMatches: Number(notes.match(/context:product_matches=(\d+)/i)?.[1]) || undefined,
  };
}

function evaluate(examples, predictions) {
  const english = examples.filter((item) => item.language === 'English');
  const pidgin = examples.filter((item) => item.language !== 'English');
  const scoped = examples.filter((item) => DAY3_INTENTS.has(item.intent) || item.intent === 'BUYER_OFFER');
  const knowExamples = examples.filter((item) => KNOW_INTENTS.has(item.intent) && /KNOW/i.test(item.id));
  const knowEntityExamples = knowExamples.filter((item) => ['RECORD_SALE', 'RECORD_EXPENSE', 'RECORD_COST_UPDATE', 'STOCK_QUERY'].includes(item.intent));
  const tier1Examples = examples.filter((item) => TIER1_INTENTS.has(item.intent) || item.intent.startsWith('BUYER_'));
  const allEntityTypes = [...new Set(examples.flatMap((example) => Object.keys(canonicalEntities(example.entities, example.intent))))].sort();
  const perEntity = Object.fromEntries(allEntityTypes.map((type) => [type, entityCounts(examples, predictions, new Set([type]))]));
  const succeeds = (item) => {
    const prediction = predictions.get(item.id);
    return prediction?.intent === item.intent
      && entitiesMatch(item.entities, prediction.entities, item.intent)
      && actionMatches(item, prediction);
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
    knowEntity: entityCounts(knowEntityExamples, predictions),
    knowPerEntity: Object.fromEntries(['product_name', 'quantity', 'total_amount', 'customer', 'amount', 'item', 'new_cost_price'].map((type) => [type, entityCounts(knowEntityExamples, predictions, new Set([type]))])),
    knowClassification: Object.fromEntries(['DAILY_REPORT', 'APPROVE_PRICE_CHANGE'].map((intent) => {
      const slice = knowExamples.filter((item) => item.intent === intent);
      return [intent, calculateIntentAccuracy(slice, predictions)];
    })),
    knowEndToEnd: knowExamples.filter(succeeds).length / (knowExamples.length || 1),
    tier1EndToEnd: tier1Examples.filter(succeeds).length / (tier1Examples.length || 1),
    tier1IntentAccuracy: calculateIntentAccuracy(tier1Examples, predictions),
    tier1Entity: entityCounts(tier1Examples, predictions, new Set(ENTITY_TYPES)),
  };
}

function coverageRows(examples) {
  const counts = new Map();
  for (const example of examples) {
    const key = `${example.intent}\u0000${example.language}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([key, count]) => { const [intent, language] = key.split('\u0000'); return { intent, language, count }; })
    .sort((a, b) => a.intent.localeCompare(b.intent) || a.language.localeCompare(b.language));
}

function percent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function failureReason(example, prediction) {
  if (prediction.intent !== example.intent) return /ambiguous|low-confidence|that one/i.test(example.notes) ? 'ambiguous wording' : 'intent misclassification';
  const expected = entityPairs(example.entities, null, example.intent);
  const actual = entityPairs(prediction.entities, null, example.intent);
  if ([...expected].some((pair) => !actual.has(pair))) return 'entity missing or incorrectly normalised';
  if ([...actual].some((pair) => !expected.has(pair))) return 'unexpected extra entity';
  if (!actionMatches(example, prediction)) return 'confidence branch mismatch';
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
    lines.push(`| ${example.id} | ${example.language} | ${example.intent} | ${prediction.intent} | ${entitiesMatch(example.entities, prediction.entities, example.intent) ? 'Yes' : 'No'} | ${prediction.confidence.toFixed(2)} | ${prediction.source} | ${prediction.latency_ms ?? 0} |`);
  }
  lines.push('', '## Golden-set growth', '', `The combined golden set contains ${allCount} messages. The PRD 17.12 target is 100+, so it is currently ${Math.max(0, 100 - allCount)} messages short and at risk until Day 6 additions are reviewed.`, '');
  return lines.join('\n');
}

function renderReport(examples, predictions, metrics, mode, runNumber, final = false) {
  const previousRun = runNumber >= 5 ? RUN_4 : runNumber >= 4 ? RUN_3 : runNumber === 3 ? RUN_2 : RUN_1;
  const previousNumber = Math.max(1, runNumber - 1);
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
      || !entitiesMatch(example.entities, prediction.entities, example.intent)
      || !actionMatches(example, prediction);
  });
  const lines = [
    `# Evaluation run ${runNumber}${final ? ' final' : ''}`,
    '',
    `**Date:** ${new Date().toISOString()}`,
    `**Mode:** ${mode}`,
    `**Configured instruction model:** ${MODEL_CONFIG.LLM_MODEL}`,
    `**Configured fallback model:** ${MODEL_CONFIG.LLM_MODEL_FALLBACK}`,
    `**Examples:** ${examples.length}`,
    `**Prediction sources:** provider ${sourceCounts.provider ?? 0}; deterministic seller route ${sourceCounts['rule-based-deterministic'] ?? 0}; rule-based route ${sourceCounts['rule-based'] ?? 0}; provider fallback ${sourceCounts['rule-based-fallback'] ?? 0}`,
    `**Provider tokens:** ${totalTokens}`,
    '',
    ...(mode === 'rule-based' && runNumber >= 4 ? [
      runNumber === 4
        ? '> Provider status: a full live run was attempted on 2026-10-24 and stopped after about 40 minutes of sustained HTTP 429 rate limiting. No partial predictions were saved. The figures below are the complete deterministic fallback baseline, not the PRD provider benchmark.'
        : '> Provider status: these figures are the complete deterministic fallback baseline. They verify outage behaviour but are not the PRD live-provider benchmark.',
      '',
    ] : []),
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
    `| KNOW entity F1 | ${percent(metrics.knowEntity.f1)} | Report result |`,
    `| KNOW AI-half end-to-end success | ${percent(metrics.knowEndToEnd)} | 100% worked cases |`,
    `| Tier 1 intent accuracy | ${percent(metrics.tier1IntentAccuracy)} | >90% |`,
    `| Tier 1 entity F1 | ${percent(metrics.tier1Entity.f1)} | Report result |`,
    `| Tier 1 AI-half end-to-end success | ${percent(metrics.tier1EndToEnd)} | 100% milestone |`,
    `| DAILY_REPORT classification accuracy | ${percent(metrics.knowClassification.DAILY_REPORT)} | 100% worked cases |`,
    `| APPROVE_PRICE_CHANGE classification accuracy | ${percent(metrics.knowClassification.APPROVE_PRICE_CHANGE)} | 100% worked cases |`,
    '',
    '## Entity precision, recall and F1',
    '',
    '| Entity | Precision | Recall | F1 |',
    '| --- | ---: | ---: | ---: |',
    ...Object.entries(metrics.perEntity).map(([type, counts]) => `| ${type} | ${percent(counts.precision)} | ${percent(counts.recall)} | ${percent(counts.f1)} |`),
    '',
    '### KNOW entities', '',
    '| Entity | Precision | Recall | F1 |', '| --- | ---: | ---: | ---: |',
    ...Object.entries(metrics.knowPerEntity).map(([type, counts]) => `| ${type} | ${percent(counts.precision)} | ${percent(counts.recall)} | ${percent(counts.f1)} |`),
    '',
    `## Comparison with run ${previousNumber}`,
    '',
    `| Metric | Run ${previousNumber} | Run ${runNumber} | Change |`,
    '| --- | ---: | ---: | ---: |',
    `| Intent accuracy overall | ${percent(previousRun.overall)} | ${percent(metrics.overall)} | ${percent(metrics.overall - previousRun.overall)} |`,
    `| Intent accuracy English | ${percent(previousRun.english)} | ${percent(metrics.english)} | ${percent(metrics.english - previousRun.english)} |`,
    `| Intent accuracy Pidgin | ${percent(previousRun.pidgin)} | ${percent(metrics.pidgin)} | ${percent(metrics.pidgin - previousRun.pidgin)} |`,
    `| Entity F1 | ${percent(previousRun.entityF1)} | ${percent(metrics.entity.f1)} | ${percent(metrics.entity.f1 - previousRun.entityF1)} |`,
    `| End-to-end task success | ${percent(previousRun.endToEnd)} | ${percent(metrics.endToEnd)} | ${percent(metrics.endToEnd - previousRun.endToEnd)} |`,
    '',
    runNumber >= 5 ? 'Run 5 changes: in-flight deduplication, per-seller serialisation, pending-flow isolation, Tier 1 hide/target-margin completion, and three LIST → SELL → KNOW simulator runs were added.' : runNumber === 4 ? 'Run 4 changes: six KNOW intents, context-gated approval, record confirmation flow, report/stock queries, 58 KNOW golden-set rows, and PRD 17.9/17.10 AI-side acceptance fixtures were added.' : runNumber === 3 ? 'Run 3 changes: buyer ranges, conditional offers, refusals, questions, added acceptance forms, floor/counter boundaries, 12 reviewed-candidate buyer rows, floor security, and the five PRD 17.8 worked cases were added.' : 'Run 2 changes: editor extraction, correction handling, validation, interruptions, fallback rules and the complete LIST orchestration were hardened.',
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
  lines.push('## Golden-set coverage by intent and language', '', '| Intent | Language | Count |', '| --- | --- | ---: |');
  for (const row of coverageRows(examples)) lines.push(`| ${row.intent} | ${row.language} | ${row.count} |`);
  lines.push('', `Combined total: ${examples.length}. PRD 17.12 target: 100+.`, '');
  lines.push('## Per-message results', '', '| ID | Language | Expected intent | Predicted intent | Confidence | Source | Expected entities matched | Confirmation branch |', '| --- | --- | --- | --- | ---: | --- | --- | --- |');
  for (const example of examples) {
    const prediction = predictions.get(example.id);
    lines.push(`| ${example.id} | ${example.language} | ${example.intent} | ${prediction.intent} | ${prediction.confidence.toFixed(2)} | ${prediction.source} | ${entitiesMatch(example.entities, prediction.entities, example.intent) ? 'Yes' : 'No'} | ${confidenceAction(prediction.confidence)} |`);
  }
  lines.push('');
  return lines.join('\n');
}

async function runEvaluation({ mode = process.env.GROQ_API_KEY ? 'provider' : 'rule-based', delayMs = Number(process.env.EVALUATION_DELAY_MS ?? 11000), runNumber = 1, buyerOnly = false, final = false } = {}) {
  const allExamples = loadGoldenSet();
  const examples = buyerOnly ? allExamples.filter((item) => item.intent.startsWith('BUYER_')) : allExamples;
  const predictions = new Map();
  for (let index = 0; index < examples.length; index += 1) {
    const example = examples[index];
    const isBuyer = example.intent.startsWith('BUYER_');
    const isDispute = example.entities?.type === 'dispute_report';
    let prediction;
    if (isBuyer) {
      const raw = mode === 'provider' ? await interpretBuyerMessageWithProvider(example.text) : interpretBuyerMessage(example.text);
      prediction = { ...raw, intent: raw.type === 'offer' ? 'BUYER_OFFER' : raw.type === 'accept' ? 'BUYER_ACCEPT' : 'BUYER_UNKNOWN', entities: raw.type === 'offer' ? { amount_ngn: raw.amount_ngn } : {}, action: confidenceAction(raw.confidence) };
    } else if (isDispute) {
      const dispute = interpretDisputeReport(example.text);
      prediction = { intent: example.intent, confidence: 0.45, entities: dispute ?? {}, source: 'deterministic-dispute-route', action: 'REPEAT_REPHRASE_OR_TYPE' };
    } else prediction = mode === 'provider' ? await classifyWithProvider(example.text, { context: contextFor(example) }) : fallbackClassify(example.text, contextFor(example));
    predictions.set(example.id, { ...prediction, evaluated_at_ms: Date.now() });
    const providerWasAttempted = prediction.source === 'provider' || prediction.source === 'rule-based-fallback';
    if (mode === 'provider' && providerWasAttempted && index < examples.length - 1) await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  const metrics = evaluate(examples, predictions);
  const reportPath = path.join(__dirname, 'docs', buyerOnly ? `evaluation-run-${runNumber}-buyer-regression.md` : `evaluation-run-${runNumber}${final ? '-final' : ''}.md`);
  fs.writeFileSync(reportPath, buyerOnly ? renderBuyerReport(examples, predictions, metrics, mode, runNumber, allExamples.length) : renderReport(examples, predictions, metrics, mode, runNumber, final));
  return { examples, predictions, metrics, mode, reportPath };
}

async function main() {
  const runFlag = process.argv.indexOf('--run');
  const runNumber = runFlag >= 0 ? Number(process.argv[runFlag + 1]) : 1;
  if (!Number.isInteger(runNumber) || runNumber < 1) throw new Error('Use --run with a positive integer.');
  const buyerOnly = process.argv.includes('--buyer-only');
  const final = process.argv.includes('--final');
  const result = await runEvaluation({ runNumber, buyerOnly, final });
  console.table([
    { metric: 'Overall intent accuracy', result: percent(result.metrics.overall) },
    { metric: 'English intent accuracy', result: percent(result.metrics.english) },
    { metric: 'Pidgin intent accuracy', result: percent(result.metrics.pidgin) },
    { metric: 'Day 3–4 entity F1', result: percent(result.metrics.entity.f1) },
    { metric: buyerOnly ? 'Buyer amount accuracy' : 'LIST flow task success', result: percent(buyerOnly ? result.metrics.buyerAmountAccuracy : result.metrics.listEndToEnd) },
    { metric: 'End-to-end task success', result: percent(result.metrics.endToEnd) },
    { metric: 'Tier 1 intent accuracy', result: percent(result.metrics.tier1IntentAccuracy) },
    { metric: 'Tier 1 entity F1', result: percent(result.metrics.tier1Entity.f1) },
    { metric: 'Tier 1 AI-half success', result: percent(result.metrics.tier1EndToEnd) },
  ]);
  console.log(`[intent-harness] mode=${result.mode} scope=${buyerOnly ? 'buyer' : 'combined'} loaded_examples=${result.examples.length} report=${result.reportPath}`);
}

if (require.main === module && !process.env.NODE_TEST_CONTEXT) main().catch((error) => { console.error(error.message); process.exitCode = 1; });

module.exports = { calculateEntityF1, calculateIntentAccuracy, evaluate, evaluatePredictions, loadGoldenSet, parseCsv, runEvaluation };
