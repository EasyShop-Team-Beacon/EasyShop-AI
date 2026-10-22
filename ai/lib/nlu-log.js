'use strict';

function createNluLogger(repository) {
  return async function logNluExtraction(record) {
    const safeRecord = {
      task: record.event,
      model: record.model ?? null,
      latency_ms: record.latency_ms ?? null,
      tokens: record.tokens ?? null,
      confidence: record.confidence ?? null,
      intent: record.intent ?? null,
      source: record.source ?? null,
      error_name: record.error_name ?? null,
      error_message: record.error_message ?? null,
      created_at: new Date().toISOString(),
    };
    await repository.insert('nlu_extractions', safeRecord);
    return safeRecord;
  };
}

module.exports = { createNluLogger };
