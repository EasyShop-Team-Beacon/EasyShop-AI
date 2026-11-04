'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fallbackClassify } = require('./nlu');

const fixedCases = [
  ['I bought 20 cartons of noodles from Mama T at 4.8k each.', 'RECORD_SUPPLIER_PURCHASE', { supplier: 'Mama T', product: 'cartons of noodles', quantity: 20, cost_per_unit: 4800 }],
  ['Who still owes me money?', 'DEBT_QUERY', {}],
  ['Set the delivery fee for Lekki to 3,500.', 'SET_DELIVERY_FEE', { location: 'Lekki', delivery_fee_ngn: 3500 }],
  ['Send the new-arrivals flyer to my customers.', 'SEND_FLYER', { flyer_name: 'new arrivals', audience: 'customers' }],
  ['Send me my dashboard link.', 'DASHBOARD_LINK', {}],
  ['Approve the suggested price for the blue gown.', 'APPROVE_PRICE_CHANGE', { confirmation: true, product_name: 'blue gown' }],
  ['Ngozi don pay the 25k wey she owe me.', 'MARK_DEBT_PAID', { customer_name: 'Ngozi' }],
  ['I buy 20 cartons of noodles from Mama T for 4.8k each.', 'RECORD_SUPPLIER_PURCHASE', { supplier: 'Mama T', product: 'cartons of noodles', quantity: 20, cost_per_unit: 4800 }],
  ['Who still dey owe me money?', 'DEBT_QUERY', {}],
  ['Set delivery fee for Lekki make e be 3.5k.', 'SET_DELIVERY_FEE', { location: 'Lekki', delivery_fee_ngn: 3500 }],
  ['Send new-arrivals flyer give my customers.', 'SEND_FLYER', { flyer_name: 'new arrivals', audience: 'customers' }],
  ['Give me my dashboard link.', 'DASHBOARD_LINK', {}],
  ['Approve the new price for blue gown.', 'APPROVE_PRICE_CHANGE', { confirmation: true, product_name: 'blue gown' }],
];

test('Day 15 fixes close every Day 14 deterministic failure', () => {
  for (const [text, intent, entities] of fixedCases) {
    const actual = fallbackClassify(text, { now: '2026-10-24T10:00:00+01:00', pendingPriceSuggestion: true });
    assert.equal(actual.intent, intent, text);
    assert.deepEqual(actual.entities, entities, text);
  }
});

test('supplier purchases preserve unit cost and never calculate a total', () => {
  for (const text of ['I bought 3 bags from Kemi at N12,500 each.', 'I buy 4 bags from Kemi for 12.5k each.']) {
    const actual = fallbackClassify(text);
    assert.equal(actual.intent, 'RECORD_SUPPLIER_PURCHASE');
    assert.equal(actual.entities.cost_per_unit, 12500);
    assert.equal(Object.hasOwn(actual.entities, 'total_cost_ngn'), false);
  }
});
