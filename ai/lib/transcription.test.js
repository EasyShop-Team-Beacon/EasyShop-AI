'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { transcribeVoiceNote } = require('./transcription');

function tempAudio() {
  const filePath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'easyshop-')), 'note.ogg');
  fs.writeFileSync(filePath, 'test');
  return filePath;
}

test('rejects long voice notes without calling the provider', async () => {
  const filePath = tempAudio();
  const result = await transcribeVoiceNote({ filePath, durationSeconds: 61, client: null });
  assert.equal(result.code, 'VOICE_TOO_LONG');
  assert.equal(result.message, 'Please keep voice notes under one minute.');
  assert.equal(fs.existsSync(filePath), false);
});

test('transcribes and deletes the voice file by default', async () => {
  const filePath = tempAudio();
  const client = { audio: { transcriptions: { create: async () => ({ text: 'I wan list black heels' }) } } };
  const result = await transcribeVoiceNote({ filePath, durationSeconds: 3, client });
  assert.equal(result.ok, true);
  assert.equal(fs.existsSync(filePath), false);
});

test('returns M18 and deletes the file on provider failure', async () => {
  const filePath = tempAudio();
  const client = { audio: { transcriptions: { create: async () => { throw new Error('offline'); } } } };
  const result = await transcribeVoiceNote({ filePath, durationSeconds: 3, client });
  assert.equal(result.code, 'TRANSCRIPTION_FAILED');
  assert.equal(fs.existsSync(filePath), false);
});
