'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeVoiceTranscript, transcribeVoiceNote } = require('./transcription');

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
  let request;
  const client = { audio: { transcriptions: { create: async (input) => { request = input; return { text: 'I wan list black heels' }; } } } };
  const result = await transcribeVoiceNote({ filePath, durationSeconds: 3, client });
  assert.equal(result.ok, true);
  assert.equal(request.language, 'en');
  assert.equal(request.temperature, 0);
  assert.match(request.prompt, /Nigerian Pidgin/);
  assert.equal(fs.existsSync(filePath), false);
});

test('returns M18 and deletes the file on provider failure', async () => {
  const filePath = tempAudio();
  const client = { audio: { transcriptions: { create: async () => { throw new Error('offline'); } } } };
  const result = await transcribeVoiceNote({ filePath, durationSeconds: 3, client });
  assert.equal(result.code, 'TRANSCRIPTION_FAILED');
  assert.equal(fs.existsSync(filePath), false);
});

test('normalises narrow Nigerian voice transcription confusions without changing unrelated text', () => {
  assert.equal(normalizeVoiceTranscript('Designer Eels, selling for 45k, cost 30k, I have 10p.', 'English'), 'Designer heels, selling for 45k, cost 30k, I have 10 pairs.');
  assert.equal(normalizeVoiceTranscript('I won list blue slippers, 8 piers, sell them 12k, cost na 7k.', 'Pidgin'), 'I wan list blue slippers, 8 pairs, sell am 12k, cost na 7k.');
  assert.equal(normalizeVoiceTranscript("I don't spend 5k for transport.", 'Pidgin'), 'I don spend 5k for transport.');
  assert.equal(normalizeVoiceTranscript("I don't spend money on transport.", 'English'), "I don't spend money on transport.");
});
