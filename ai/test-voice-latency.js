'use strict';

const path = require('node:path');
const { transcribeVoiceNote } = require('./lib/transcription');

async function main() {
  const filePath = path.resolve(process.argv[2] ?? path.join(__dirname, 'test-assets', 'latency-30s.ogg'));
  const durationSeconds = Number(process.argv[3] ?? 30);
  const started = performance.now();
  const result = await transcribeVoiceNote({ filePath, durationSeconds, optInStore: true });
  const latencyMs = Math.round(performance.now() - started);
  console.log(JSON.stringify({ ok: result.ok, code: result.code ?? null, duration_seconds: durationSeconds, latency_ms: latencyMs, under_10_seconds: latencyMs < 10000, transcript_characters: result.transcript?.length ?? 0 }));
  if (!result.ok || latencyMs >= 10000) process.exitCode = 1;
}

if (require.main === module && !process.env.NODE_TEST_CONTEXT) main().catch((error) => { console.error(error.message); process.exitCode = 1; });

