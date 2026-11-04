'use strict';

const { execFileSync } = require('node:child_process');
const { fallbackClassify } = require('./lib/nlu');
const { transcribeVoiceNote } = require('./lib/transcription');

const CASES = Object.freeze([
  { language: 'English', intent: 'LIST_PRODUCT', entities: { product_name: 'Designer heels', selling_price_ngn: 45000, cost_price_ngn: 30000, quantity: 10 } },
  { language: 'Pidgin', intent: 'LIST_PRODUCT', entities: { product_name: 'blue slippers', selling_price_ngn: 12000, cost_price_ngn: 7000, quantity: 8 } },
  { language: 'English', intent: 'RECORD_SALE', entities: { product_name: 'bags', quantity: 2, total_amount: 70000 } },
  { language: 'Pidgin', intent: 'RECORD_EXPENSE', entities: { amount: 5000, item: 'transport' } },
  { language: 'English', intent: 'STOCK_QUERY', entities: { product_name: 'heels' } },
  { language: 'Pidgin', intent: 'DAILY_REPORT', entities: {} },
  { language: 'Mixed', intent: 'RECORD_COST_UPDATE', entities: { product_name: 'shoes', new_cost_price: 34000 } },
]);

function durationSeconds(filePath) {
  return Number(execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', filePath,
  ], { encoding: 'utf8' }).trim());
}

function sameValue(expected, actual) {
  if (typeof expected === 'string' && typeof actual === 'string') return expected.toLowerCase() === actual.toLowerCase();
  return expected === actual;
}

function expectedEntitiesMatch(expected, actual = {}) {
  return Object.entries(expected).every(([key, value]) => sameValue(value, actual[key]));
}

async function main(filePaths = process.argv.slice(2)) {
  if (filePaths.length !== CASES.length) throw new Error(`Provide exactly ${CASES.length} voice-note paths in test-set order.`);
  const results = [];
  for (let index = 0; index < CASES.length; index += 1) {
    const testCase = CASES[index];
    const filePath = filePaths[index];
    const duration = durationSeconds(filePath);
    let latencyMs = null;
    const transcription = await transcribeVoiceNote({
      filePath,
      durationSeconds: duration,
      language: testCase.language,
      optInStore: true,
      logger: (event) => { latencyMs = event.latency_ms ?? latencyMs; },
    });
    const rawNlu = transcription.ok ? fallbackClassify(transcription.rawTranscript) : null;
    const nlu = transcription.ok ? fallbackClassify(transcription.transcript) : null;
    const rawPassed = Boolean(transcription.ok && rawNlu.intent === testCase.intent && expectedEntitiesMatch(testCase.entities, rawNlu.entities));
    const pipelinePassed = Boolean(transcription.ok && nlu.intent === testCase.intent && expectedEntitiesMatch(testCase.entities, nlu.entities));
    const result = {
      note: index + 1,
      language: testCase.language,
      duration_seconds: duration,
      raw_transcript: transcription.rawTranscript ?? null,
      transcript: transcription.transcript ?? null,
      expected_intent: testCase.intent,
      raw_intent: rawNlu?.intent ?? null,
      actual_intent: nlu?.intent ?? null,
      raw_entities_matched: rawNlu ? expectedEntitiesMatch(testCase.entities, rawNlu.entities) : false,
      expected_entities_matched: nlu ? expectedEntitiesMatch(testCase.entities, nlu.entities) : false,
      latency_ms: latencyMs,
      raw_passed: rawPassed,
      pipeline_passed: pipelinePassed,
    };
    results.push(result);
    console.log(JSON.stringify(result));
  }
  const rawPassed = results.filter((result) => result.raw_passed).length;
  const pipelinePassed = results.filter((result) => result.pipeline_passed).length;
  console.log(JSON.stringify({
    summary: true,
    raw_passed: rawPassed,
    pipeline_passed: pipelinePassed,
    total: results.length,
    raw_success_percent: Number((rawPassed / results.length * 100).toFixed(1)),
    pipeline_success_percent: Number((pipelinePassed / results.length * 100).toFixed(1)),
  }));
  if (rawPassed / results.length <= 0.85) process.exitCode = 1;
}

if (require.main === module && !process.env.NODE_TEST_CONTEXT) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}

module.exports = { CASES, expectedEntitiesMatch, main };
