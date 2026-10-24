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
  const proposal = await instance.handleText({ messageId: '1', sellerId: 's', text: 'I wan list black heels, 10 pairs, selling price 45k, cost price 30k.', language: 'English', context: { photoProvided: true } });
  assert.match(proposal.message, /Correct\? Reply Yes or No/);
  assert.equal(saves(), 0);
  const saved = await instance.handleText({ messageId: '2', sellerId: 's', text: 'Yes' });
  assert.equal(saved.saved, true);
  assert.equal(saves(), 1);
  assert.match(saved.messages[2], /45,000.*10.*https:\/\/shop\.example/);
});

test('voice transcript enters the LIST flow and still waits for Yes', async () => {
  const { instance, saves } = service({ transcribe: async () => ({ ok: true, transcript: 'I wan list black heels, 10 pairs, selling price 45k, cost price 30k.' }) });
  const proposal = await instance.handleVoice({ messageId: 'v1', sellerId: 'voice', filePath: 'injected-test.ogg', durationSeconds: 3, language: 'English', context: { photoProvided: true } });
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
  assert.match(proposal.message, /blue slippers.*12,000.*7,000.*8/);
  assert.match(proposal.message, /E correct\?/);
});

test('detected Pidgin controls the reply when the caller supplies no language', async () => {
  const { instance } = service();
  const proposal = await instance.handleText({ messageId: 'pg-auto-1', sellerId: 'pg-auto', text: 'I wan list blue slippers, 8 pairs, sell am 12k, cost na 7k.', context: { photoProvided: true } });
  assert.equal(proposal.nlu.language, 'Nigerian Pidgin');
  assert.match(proposal.message, /E correct\?/);
});

test('ambiguous, missing and invalid editor details return safe seller guidance', async () => {
  const { instance, saves } = service();
  const ambiguous = await instance.handleText({ messageId: 'v-ambiguous', sellerId: 'v1', text: 'Change the price of the heels to 50k.', context: { productMatches: 2 } });
  assert.match(ambiguous.message, /Which product do you mean/i);
  const missing = await instance.handleText({ messageId: 'v-missing', sellerId: 'v2', text: 'Add 5 more heels.', context: { productMatches: 0 } });
  assert.match(missing.message, /cannot find heels.*say 'list'/i);
  const invalid = await instance.handleText({ messageId: 'v-invalid', sellerId: 'v3', text: 'Change the price of the heels to 0.', context: { productMatches: 1 } });
  assert.match(invalid.message, /positive amount/i);
  assert.equal(saves(), 0);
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
  const proposal = await instance.handleText({ messageId: 'p1', sellerId: 'photo', text: 'I wan list black heels, 10 pairs, selling price 45k, cost price 30k.', language: 'English', context: { photoProvided: false } });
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
  assert.equal(result.nlu.source, 'rule-based-fallback');
});

test('exact PRD example with three photos saves, processes photos and returns flyer plus data-safe caption', async () => {
  const calls = [];
  const productsApi = {
    create: async (item) => { calls.push(['create', item]); return { ...item, id: 'p1', name: item.product_name, catalog_url: 'https://shop.example/p/1' }; },
    addPhotos: async (id, urls) => { calls.push(['photos', id, urls]); return { processed: true, count: urls.length }; },
    createFlyer: async (id) => { calls.push(['flyer', id]); return { url: 'https://shop.example/f/1.webp' }; },
  };
  const { instance } = service({ productsApi, transcribe: async () => ({ ok: true, transcript: 'Designer heels, selling for 45k, cost 30k, I have 10 pairs' }) });
  const proposal = await instance.handleVoice({ messageId: 'd1', sellerId: 'designer', filePath: 'designer.ogg', durationSeconds: 5, context: { photoProvided: true, photoUrls: ['media://1', 'media://2', 'media://3'] } });
  assert.match(proposal.message, /Designer heels.*45,000.*30,000.*10/);
  assert.equal(calls.length, 0);
  const result = await instance.handleText({ messageId: 'd2', sellerId: 'designer', text: 'Yes' });
  assert.equal(result.saved, true);
  assert.deepEqual(calls.map((item) => item[0]), ['create', 'photos', 'flyer']);
  assert.equal(result.photos.count, 3);
  assert.match(result.messages.join(' '), /45,000.*10.*https:\/\/shop\.example\/p\/1/);
  assert.match(result.messages.join(' '), /https:\/\/shop\.example\/f\/1\.webp/);
  assert.deepEqual(Object.keys(calls[0][1]).sort(), ['cost_price_ngn', 'product_name', 'quantity', 'selling_price_ngn']);
});

test('EDIT_PRODUCT and ADD_STOCK read back and mutate only after Yes', async () => {
  const calls = [];
  const productsApi = {
    update: async (id, change) => { calls.push(['update', id, change]); return { id, ...change }; },
    addStock: async (id, quantity) => { calls.push(['stock', id, quantity]); return { id, quantity }; },
  };
  const { instance } = service({ productsApi });
  const edit = await instance.handleText({ messageId: 'e1', sellerId: 'editor', text: 'Change the price of the heels to 50k.', context: { productMatches: 1, productId: 'p1', existingFloorPrice: 30000 } });
  assert.match(edit.message, /Correct\? Reply Yes or No/);
  assert.equal(calls.length, 0);
  await instance.handleText({ messageId: 'e2', sellerId: 'editor', text: 'Yes' });
  const stock = await instance.handleText({ messageId: 'a1', sellerId: 'stock-editor', text: 'Add 5 more heels.', context: { productMatches: 1, productId: 'p1' } });
  assert.match(stock.message, /add 5 to heels stock/i);
  assert.equal(calls.length, 1);
  await instance.handleText({ messageId: 'a2', sellerId: 'stock-editor', text: 'Yes' });
  assert.deepEqual(calls.map((item) => item[0]), ['update', 'stock']);
});

test('mid-flow interruption is answered while the pending confirmation is preserved', async () => {
  const { instance, saves } = service({
    classify: async (text, input) => text.includes('stock level')
      ? { intent: 'STOCK_QUERY', confidence: 0.95, entities: {}, action: 'READ_BACK_AND_CONFIRM', validation: { valid: true, issues: [] } }
      : fallbackClassify(text, input.context),
    answerInterruption: async () => 'You have 12 units left.',
  });
  await instance.handleText({ messageId: 'i1', sellerId: 'interrupt', text: 'List heels, 2 pairs, selling 45k, cost 30k.', context: { photoProvided: true } });
  const interruption = await instance.handleText({ messageId: 'i2', sellerId: 'interrupt', text: 'What is my stock level?' });
  assert.equal(interruption.parked, true);
  assert.match(interruption.message, /12 units.*still waiting/);
  const saved = await instance.handleText({ messageId: 'i3', sellerId: 'interrupt', text: 'Yes' });
  assert.equal(saved.saved, true);
  assert.equal(saves(), 1);
});

test('combined transcription and model outage still sends an approved fallback response', async () => {
  const { instance } = service({
    transcribe: async () => ({ ok: false, code: 'TRANSCRIPTION_FAILED', message: 'I could not hear that clearly. Please send the voice note again or type your message.' }),
    classify: async () => { throw new Error('model provider unavailable'); },
  });
  const result = await instance.handleVoice({ messageId: 'down1', sellerId: 'down', filePath: 'bad.ogg', durationSeconds: 4 });
  assert.equal(result.ok, false);
  assert.match(result.message, /send the voice note again or type/i);
});

test('floor conflict blocks an edit before confirmation', async () => {
  const { instance, saves } = service();
  const result = await instance.handleText({ messageId: 'floor1', sellerId: 'floor', text: 'Change the price of the heels to 30k.', context: { productMatches: 1, productId: 'p1', existingFloorPrice: 32000 } });
  assert.equal(result.saved, false);
  assert.match(result.message, /cannot be below.*32,000/i);
  assert.equal(saves(), 0);
});

test('service enforces medium and low confidence before creating pending state', async () => {
  const classify = async (text) => ({
    intent: 'LIST_PRODUCT',
    confidence: text === 'medium' ? 0.8 : 0.5,
    entities: {},
    language: 'English',
    action: text === 'medium' ? 'CLARIFY_THEN_CONFIRM' : 'REPEAT_REPHRASE_OR_TYPE',
    validation: { valid: false, issues: ['missing_product_name'] },
  });
  const { instance, saves } = service({ classify });
  const medium = await instance.handleText({ messageId: 'confidence-medium', sellerId: 'confidence', text: 'medium' });
  assert.match(medium.message, /clarify/i);
  const low = await instance.handleText({ messageId: 'confidence-low', sellerId: 'confidence', text: 'low' });
  assert.match(low.message, /send the voice note again or type/i);
  assert.equal(instance.flow.hasPending('confidence'), false);
  assert.equal(saves(), 0);
});

test('SET_FLOOR_PRICE completes extract, validate, read-back and save-on-Yes through the service', async () => {
  const updates = [];
  const { instance } = service({ productsApi: {
    create: async () => { throw new Error('not used'); },
    update: async (id, change) => { updates.push([id, change]); return { id, ...change }; },
  } });
  const proposal = await instance.handleText({ messageId: 'floor-service-1', sellerId: 'floor-service', text: 'Lowest price for the heels na 32k. Only one counter', context: { productMatches: 1, productId: 'p1', sellingPrice: 45000 } });
  assert.equal(proposal.saved, false);
  assert.match(proposal.message, /32,000.*1 counter/i);
  assert.equal(updates.length, 0);
  const saved = await instance.handleText({ messageId: 'floor-service-2', sellerId: 'floor-service', text: 'Yes' });
  assert.equal(saved.saved, true);
  assert.deepEqual(updates[0], ['p1', { floor_price_ngn: 32000, negotiation_enabled: true, max_counter_offers: 1 }]);
});

test('floor equality disables negotiation while invalid counter limits never enter confirmation', async () => {
  const updates = [];
  const { instance } = service({ productsApi: {
    create: async () => { throw new Error('not used'); },
    update: async (id, change) => { updates.push([id, change]); return { id, ...change }; },
  } });
  const equal = await instance.handleText({ messageId: 'floor-equal-1', sellerId: 'floor-equal', text: 'My last price for the bag na 32k', context: { productMatches: 1, productId: 'p1', sellingPrice: 32000 } });
  assert.equal(equal.saved, false);
  await instance.handleText({ messageId: 'floor-equal-2', sellerId: 'floor-equal', text: 'Yes' });
  assert.equal(updates[0][1].negotiation_enabled, false);
  const invalid = await instance.handleText({ messageId: 'floor-three-1', sellerId: 'floor-three', text: 'My last price for the bag na 30k. Three counters', context: { productMatches: 1, productId: 'p1', sellingPrice: 45000 } });
  assert.match(invalid.message, /must be 1 or 2/i);
  assert.equal(instance.flow.hasPending('floor-three'), false);
});

test('HIDE_PRODUCT and SET_TARGET_MARGIN read back and mutate only after confirmation', async () => {
  const calls = [];
  const { instance } = service({
    productsApi: {
      create: async () => { throw new Error('not used'); },
      update: async (id, change) => { calls.push(['product', id, change]); return { id, ...change }; },
    },
    settingsApi: {
      setTargetMargin: async (margin) => { calls.push(['margin', margin]); return { target_margin_percent: margin }; },
    },
  });
  const hide = await instance.handleText({ messageId: 'hide-1', sellerId: 'hide', text: 'Hide the old leather belt from my catalogue', context: { productMatches: 1, productId: 'p-hide' } });
  assert.match(hide.message, /hide old leather belt/i);
  assert.equal(calls.length, 0);
  await instance.handleText({ messageId: 'hide-2', sellerId: 'hide', text: 'Yes' });
  const margin = await instance.handleText({ messageId: 'margin-1', sellerId: 'margin', text: 'Make my target margin 35 percent' });
  assert.match(margin.message, /35%/);
  assert.equal(calls.length, 1);
  await instance.handleText({ messageId: 'margin-2', sellerId: 'margin', text: 'Yes' });
  assert.deepEqual(calls, [['product', 'p-hide', { status: 'Hidden' }], ['margin', 35]]);
});

test('target margin never claims success when the settings API is unavailable', async () => {
  const classify = async (text) => text === 'Yes'
    ? { intent: 'CONFIRM', confidence: 0.96, entities: { confirmation: true }, language: 'English', action: 'READ_BACK_AND_CONFIRM', validation: { valid: true, issues: [] } }
    : { intent: 'SET_TARGET_MARGIN', confidence: 0.93, entities: { target_margin_percent: 35 }, language: 'English', action: 'READ_BACK_AND_CONFIRM', validation: { valid: true, issues: [] } };
  const service = new EasyShopAiService({ productsApi: {}, knowApi: {}, classify });
  await service.handleText({ messageId: 'margin-missing-1', sellerId: 'seller-margin-missing', text: 'Make my target margin 35 percent' });
  const result = await service.handleText({ messageId: 'margin-missing-2', sellerId: 'seller-margin-missing', text: 'Yes' });
  assert.equal(result.saved, false);
  assert.match(result.message, /could not update/i);
});

test('concurrent duplicate confirmations execute the mutation once', async () => {
  let saves = 0;
  const { instance } = service({ productsApi: {
    create: async (item) => { await new Promise((resolve) => setTimeout(resolve, 15)); saves += 1; return { ...item, name: item.product_name, catalog_url: 'https://shop.example/p/1' }; },
  } });
  await instance.handleText({ messageId: 'race-propose', sellerId: 'race', text: 'List heels, 2 pairs, selling 45k, cost 30k.', context: { photoProvided: true } });
  const [first, duplicate] = await Promise.all([
    instance.handleText({ messageId: 'race-confirm', sellerId: 'race', text: 'Yes' }),
    instance.handleText({ messageId: 'race-confirm', sellerId: 'race', text: 'Yes' }),
  ]);
  assert.equal(first, duplicate);
  assert.equal(first.saved, true);
  assert.equal(saves, 1);
});

test('concurrent messages from one seller are serialised without replacing pending state', async () => {
  const { instance } = service();
  const [proposal, competing] = await Promise.all([
    instance.handleText({ messageId: 'serial-1', sellerId: 'serial', text: 'List heels, 2 pairs, selling 45k, cost 30k.', context: { photoProvided: true } }),
    instance.handleText({ messageId: 'serial-2', sellerId: 'serial', text: 'Add 5 more bags.', context: { productMatches: 1, productId: 'bags' } }),
  ]);
  assert.equal(proposal.pendingIntent, 'LIST_PRODUCT');
  assert.equal(competing.parked, true);
  assert.equal(instance.flow.getPending('serial').type, 'LIST_PRODUCT');
});

test('concurrent voice duplicates transcribe and process only once', async () => {
  let transcriptions = 0;
  const { instance } = service({ transcribe: async () => { transcriptions += 1; await new Promise((resolve) => setTimeout(resolve, 10)); return { ok: true, transcript: 'How market be today?' }; }, knowApi: { getDailyReport: async () => ({ date: '24 Oct 2026', sales: 0, count: 0, profit: 0, items: 'none', debts: 'none', warnings: '' }) } });
  const request = { messageId: 'voice-race', sellerId: 'voice-race', filePath: 'same.ogg', durationSeconds: 2 };
  const [first, duplicate] = await Promise.all([instance.handleVoice(request), instance.handleVoice(request)]);
  assert.equal(first, duplicate);
  assert.equal(transcriptions, 1);
});
