'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fallbackClassify } = require('./nlu');
const { EasyShopAiService } = require('./service');
const { renderMessage } = require('./messages');

test('dispatch variants extract the stated order id', () => {
  for (const [text, id] of [
    ['Dispatched #1043', '1043'],
    ['dispatched 1043', '1043'],
    ['I don dispatch #1043', '1043'],
    ['Order #1043 dispatched', '1043'],
    ["I've sent out 1043", '1043'],
    ['Order ES-104 has gone out for delivery', 'ES-104'],
    ['Dispatch am don go for order 1043', '1043'],
  ]) {
    const result = fallbackClassify(text);
    assert.equal(result.intent, 'MARK_DISPATCHED', text);
    assert.equal(result.entities.order_id, id, text);
    assert.equal(result.validation.valid, true, text);
  }
});

test('unclear dispute asks one focused clarification', async () => {
  const service = new EasyShopAiService({ productsApi: {}, knowApi: {} });
  const result = await service.handleText({ messageId: 'dispute-unclear', sellerId: 'buyer', text: 'Something is wrong' });
  assert.equal(result.dispute.reason, 'unclear');
  assert.match(result.message, /What happened.*which order/i);
});

test('dispatch without an order id asks which order and creates no pending mutation', async () => {
  const service = new EasyShopAiService({ productsApi: {}, knowApi: {}, ordersApi: {} , classify: async (text, { context }) => fallbackClassify(text, context) });
  const result = await service.handleText({ messageId: 'missing-order', sellerId: 'seller', text: 'I don dispatch am' });
  assert.match(result.message, /Which order/i);
  assert.equal(service.fulfilmentFlow.hasPending('seller'), false);
});

test('service confirms dispatch once and never creates a delivery code', async () => {
  const calls = [];
  const service = new EasyShopAiService({
    productsApi: {}, knowApi: {},
    ordersApi: { markDispatched: async (id) => { calls.push(id); return { id, status: 'Dispatched' }; } },
    classify: async (text, { context }) => fallbackClassify(text, context),
  });
  const proposed = await service.handleText({ messageId: 'dispatch-1', sellerId: 'seller', text: 'Dispatched #1043' });
  assert.equal(proposed.saved, false);
  assert.equal(calls.length, 0);
  const confirmed = await service.handleText({ messageId: 'dispatch-2', sellerId: 'seller', text: 'Yes' });
  assert.equal(confirmed.saved, true);
  assert.deepEqual(calls, ['1043']);
  assert.equal('delivery_code' in confirmed, false);
});

test('dispute reports return structured language-layer data without mutation', async () => {
  const service = new EasyShopAiService({ productsApi: {}, knowApi: {}, ordersApi: { markDispatched: async () => assert.fail('must not mutate') } });
  const result = await service.handleText({ messageId: 'dispute-1', sellerId: 'buyer', text: 'Order #1043 came damaged' });
  assert.equal(result.saved, false);
  assert.deepEqual(result.dispute, { type: 'dispute_report', reason: 'wrong_or_damaged_item', reporter: 'buyer', order_id: '1043' });
});

test('missing dispute order id asks for it without inventing one', async () => {
  const service = new EasyShopAiService({ productsApi: {}, knowApi: {} });
  const result = await service.handleText({ messageId: 'dispute-2', sellerId: 'buyer', text: 'I want my refund' });
  assert.deepEqual(result.dispute, { type: 'dispute_report', reason: 'refund_request', reporter: 'buyer' });
  assert.match(result.message, /Which order/i);
});

test('M11, M12 and M13 match the approved English and Pidgin copy', () => {
  assert.equal(renderMessage('M11', { id: '1043' }, 'English'), "Payment received for #1043. Please dispatch the order, then say 'dispatched #1043'.");
  assert.equal(renderMessage('M11', { id: '1043' }, 'Nigerian Pidgin'), "Payment don enter for #1043. Abeg send the order, then talk 'dispatched #1043'.");
  assert.equal(renderMessage('M12', { id: '1043', code: '7251' }, 'English'), 'Order #1043 confirmed. Your delivery code is 7251. Give it to the rider only when you are happy with the item.');
  assert.equal(renderMessage('M12', { id: '1043', code: '7251' }, 'Nigerian Pidgin'), 'Order #1043 don confirm. Your delivery code na 7251. Give the rider only when you don see the item and e good.');
  assert.equal(renderMessage('M13', { id: '1043', net: 35000 }, 'English'), 'Order #1043 delivered ☑ Payout of N35,000 released (test mode).');
  assert.equal(renderMessage('M13', { id: '1043', net: 35000 }, 'Nigerian Pidgin'), 'Order #1043 don reach ☑ Payout of N35,000 don release (test mode).');
});
