'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { interpretBuyerMessage, sanitizeBuyerResult } = require('./buyer-interpreter');

const offers = [
  ["I'll give you 30,000", 30000], ['N30k', 30000], ['thirty thousand', 30000],
  ['Can you do 32,000?', 32000], ['I offer 40k', 40000], ['My price is 35,000 naira', 35000],
  ['I go give you 30k', 30000], ['Na 32,000 I get', 32000], ['Make e be 30k', 30000],
  ['I fit do 32,500', 32500], ['I go pay 30k for the bag', 30000], ['30', 30000],
];

test('interprets English, Pidgin and bare-number offers', () => {
  for (const [message, amount] of offers) assert.deepEqual(interpretBuyerMessage(message).amount_ngn, amount, message);
});

test('interprets English, Pidgin and code-switched acceptances', () => {
  for (const message of ['yes', 'I accept', 'deal', 'ok', 'fine', "I'll take it", 'send it', 'na so', 'I gree', 'e go', 'I accept am', 'Yes, I gree']) {
    assert.equal(interpretBuyerMessage(message).type, 'accept', message);
  }
});

test('accepts the Day 9 buyer confirmation phrase', () => {
  assert.equal(interpretBuyerMessage('Yes, I accept').type, 'accept');
});

test('concurrent buyer messages remain independent', async () => {
  const [first, second, third] = await Promise.all([
    Promise.resolve().then(() => interpretBuyerMessage('I offer 30k')),
    Promise.resolve().then(() => interpretBuyerMessage('I fit do 32,500')),
    Promise.resolve().then(() => interpretBuyerMessage('Yes, I accept')),
  ]);
  assert.equal(first.amount_ngn, 30000);
  assert.equal(second.amount_ngn, 32500);
  assert.equal(third.type, 'accept');
});

test('returns unknown for questions and ambiguous multiple amounts', () => {
  assert.equal(interpretBuyerMessage('Last price?').type, 'unknown');
  assert.equal(interpretBuyerMessage('30k or 32k').type, 'unknown');
});

test('hardens ranges, conditional offers, refusals and new acceptance forms', () => {
  assert.deepEqual(interpretBuyerMessage('Between 30 and 32k'), { type: 'offer', amount_ngn: 30000, confidence: 0.9, source: 'rule-based' });
  assert.equal(interpretBuyerMessage("I'll pay 30k if you deliver").amount_ngn, 30000);
  assert.equal(interpretBuyerMessage('30k? Never').type, 'unknown');
  assert.equal(interpretBuyerMessage('30k? Never o').type, 'unknown');
  assert.equal(interpretBuyerMessage('Is this still available?').type, 'unknown');
  for (const message of ['sold', 'no wahala', 'Ok, na so']) assert.equal(interpretBuyerMessage(message).type, 'accept', message);
});

test('sanitises confused provider output to the public contract', () => {
  assert.deepEqual(sanitizeBuyerResult({ type: 'offer', amount_ngn: 30000, floor_price: 25000, counter: 29000 }), { type: 'offer', amount_ngn: 30000 });
  assert.deepEqual(sanitizeBuyerResult({ type: 'counter', floor_price: 25000 }), { type: 'unknown', reason: 'off-topic' });
});

test('provider receives only safe context and confused output cannot leak fields', async () => {
  let request;
  const client = { chat: { completions: { create: async (input) => {
    request = input;
    return { choices: [{ message: { content: JSON.stringify({ type: 'offer', amount_ngn: 30000, floor_price_ngn: 25000, cost_price_ngn: 20000, max_counter_offers: 2, counter: 29000 }) } }], usage: { total_tokens: 12 } };
  } } } };
  const result = await require('./buyer-interpreter').interpretBuyerMessageWithProvider('What is your best price?', { client, context: { product_id: 'p1', listed_price: 45000, counters_made: 0, previous_offer: null, floor_price_ngn: 25000, cost_price_ngn: 20000, max_counter_offers: 2 } });
  assert.equal(request.messages[1].content.includes('floor_price'), false);
  assert.equal(request.messages[1].content.includes('cost_price'), false);
  assert.equal(request.messages[1].content.includes('max_counter_offers'), false);
  assert.deepEqual(require('./buyer-interpreter').publicBuyerJson(result), { type: 'offer', amount_ngn: 30000 });
});
