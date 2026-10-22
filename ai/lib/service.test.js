'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { EasyShopAiService } = require('./service');
const { fallbackClassify } = require('./nlu');

function service(options = {}) {
  let saves = 0;
  const instance = new EasyShopAiService({
    productsApi: { create: async (item) => { saves += 1; return { ...item, name: item.product_name, catalog_url: 'https://shop.example/p/1' }; } },
    classify: async (text, input) => fallbackClassify(text, input.context),
    ...options,
  });
  return { instance, saves: () => saves };
}

test('LIST happy path requires Yes and returns caption after save', async () => {
  const { instance, saves } = service();
  const proposal = await instance.handleText({ messageId: '1', sellerId: 's', text: 'I wan list black heels, 10 pairs, selling price 45k, cost price 30k.', context: { photoProvided: true } });
  assert.match(proposal.message, /Correct\? Reply Yes or No/);
  assert.equal(saves(), 0);
  const saved = await instance.handleText({ messageId: '2', sellerId: 's', text: 'Yes' });
  assert.equal(saved.saved, true);
  assert.equal(saves(), 1);
  assert.match(saved.messages[2], /45,000.*10.*https:\/\/shop\.example/);
});

test('voice transcript enters the LIST flow and still waits for Yes', async () => {
  const { instance, saves } = service({ transcribe: async () => ({ ok: true, transcript: 'I wan list black heels, 10 pairs, selling price 45k, cost price 30k.' }) });
  const proposal = await instance.handleVoice({ messageId: 'v1', sellerId: 'voice', filePath: 'injected-test.ogg', durationSeconds: 3, context: { photoProvided: true } });
  assert.match(proposal.message, /Correct\? Reply Yes or No/);
  assert.equal(saves(), 0);
  const saved = await instance.handleText({ messageId: 'v2', sellerId: 'voice', text: 'Yes' });
  assert.equal(saved.saved, true);
  assert.equal(saves(), 1);
});

test('duplicate message ID returns the first result and never repeats work', async () => {
  const { instance, saves } = service();
  await instance.handleText({ messageId: '1', sellerId: 's', text: 'I wan list black heels, 10 pairs, selling price 45k, cost price 30k.', context: { photoProvided: true } });
  const first = await instance.handleText({ messageId: '2', sellerId: 's', text: 'Yes' });
  const duplicate = await instance.handleText({ messageId: '2', sellerId: 's', text: 'Yes' });
  assert.equal(duplicate, first);
  assert.equal(saves(), 1);
});

test('Pidgin LIST happy path works with rule fallback', async () => {
  const { instance } = service();
  const proposal = await instance.handleText({ messageId: 'pg1', sellerId: 'pg', text: 'I wan list blue slippers, 8 pairs, sell am 12k, cost na 7k.', language: 'Nigerian Pidgin', context: { photoProvided: true } });
  assert.match(proposal.message, /E correct\?/);
});

test('Pidgin voice transcript completes the confirmation and save path', async () => {
  const { instance, saves } = service({ transcribe: async () => ({ ok: true, transcript: 'I wan list blue slippers, 8 pairs, sell am 12k, cost na 7k.' }) });
  const proposal = await instance.handleVoice({ messageId: 'pgv1', sellerId: 'pg-voice', filePath: 'pidgin.ogg', durationSeconds: 4, language: 'Nigerian Pidgin', context: { photoProvided: true } });
  assert.match(proposal.message, /E correct\?/);
  assert.equal(saves(), 0);
  const saved = await instance.handleText({ messageId: 'pgv2', sellerId: 'pg-voice', text: 'Na so', language: 'Nigerian Pidgin' });
  assert.equal(saved.saved, true);
  assert.equal(saves(), 1);
  assert.match(saved.messages[2], /12,000.*8.*https:\/\/shop\.example/);
});

test('a missing photo warns but does not bypass confirmation or block the save', async () => {
  const { instance, saves } = service();
  const proposal = await instance.handleText({ messageId: 'p1', sellerId: 'photo', text: 'I wan list black heels, 10 pairs, selling price 45k, cost price 30k.', context: { photoProvided: false } });
  assert.ok(proposal.warnings.includes('photo_missing_warning'));
  assert.equal(saves(), 0);
  const saved = await instance.handleText({ messageId: 'p2', sellerId: 'photo', text: 'Yes' });
  assert.equal(saved.saved, true);
  assert.equal(saves(), 1);
  assert.match(saved.messages.at(-1), /saved without a photo/i);
});

test('cost-above-price warning is visible in the seller read-back', async () => {
  const { instance, saves } = service();
  const proposal = await instance.handleText({ messageId: 'w1', sellerId: 'warning', text: 'List heels, 1 pair, selling 10k, cost 12k.', context: { photoProvided: true } });
  assert.match(proposal.message, /cost is more than the selling price/i);
  assert.equal(saves(), 0);
});

test('stock validation tells the seller the available maximum', async () => {
  const { instance } = service();
  const result = await instance.handleText({ messageId: 's1', sellerId: 'stock', text: 'Put 8 heels join stock.', context: { productMatches: 1, availableStock: 5 } });
  assert.equal(result.saved, false);
  assert.match(result.message, /up to 5/);
});

test('model failure still answers through rule-based fallback', async () => {
  const { instance } = service({ classify: async (text, input) => {
    const { classifyWithProvider } = require('./nlu');
    const client = { chat: { completions: { create: async () => { const error = new Error('offline'); error.status = 503; throw error; } } } };
    return classifyWithProvider(text, { client, context: input.context });
  } });
  const result = await instance.handleText({ messageId: 'f1', sellerId: 's', text: 'I wan list black heels, 10 pairs, selling price 45k, cost price 30k.', context: { photoProvided: true } });
  assert.ok(result.message);
  assert.equal(result.nlu.source, 'rule-based');
});
