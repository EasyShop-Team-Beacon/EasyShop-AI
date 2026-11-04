'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { interpretDisputeReport } = require('./dispute-interpreter');

const cases = [
  ['I have not received order #1043', 'not_received', 'buyer', '1043'],
  ['Order 1044 came with the wrong item', 'wrong_or_damaged_item', 'buyer', '1044'],
  ['I want a refund for #1045', 'refund_request', 'buyer', '1045'],
  ['Buyer no gree give delivery code for order #1046', 'buyer_refused_delivery_code', 'seller', '1046'],
  ['Customer no come for order ES-104', 'buyer_no_show', 'seller', 'ES-104'],
];

for (const [message, reason, reporter, orderId] of cases) {
  test(`classifies dispute report: ${message}`, () => {
    assert.deepEqual(interpretDisputeReport(message), { type: 'dispute_report', reason, reporter, order_id: orderId });
  });
}

test('keeps a dispute report when the order id is missing', () => {
  assert.deepEqual(interpretDisputeReport('The item is damaged'), {
    type: 'dispute_report', reason: 'wrong_or_damaged_item', reporter: 'buyer',
  });
});

test('does not turn an unrelated message into a dispute', () => {
  assert.equal(interpretDisputeReport('How market be today?'), null);
});
