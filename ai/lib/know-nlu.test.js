'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { fallbackClassify } = require('./nlu');

const cases = [
  ['I just sold two bags for 70k', 'RECORD_SALE', { product_name: 'bags', quantity: 2, total_amount: 70000 }],
  ['Sold 2 bags at 35k each', 'RECORD_SALE', { product_name: 'bags', quantity: 2, total_amount: 70000 }],
  ['Sold three shoes for 45,000 to Tunde', 'RECORD_SALE', { product_name: 'shoes', quantity: 3, total_amount: 45000, customer: 'Tunde' }],
  ['I just sell three shoes for 45k give Tunde', 'RECORD_SALE', { product_name: 'shoes', quantity: 3, total_amount: 45000, customer: 'Tunde' }],
  ['Sold 2 for 70', 'RECORD_SALE', { quantity: 2, total_amount: 70000 }],
  ['I don spend 5k for transport', 'RECORD_EXPENSE', { amount: 5000, item: 'transport' }],
  ['Paid 3,500 for packaging', 'RECORD_EXPENSE', { amount: 3500, item: 'packaging' }],
  ['I pay 3,500 for packaging', 'RECORD_EXPENSE', { amount: 3500, item: 'packaging' }],
  ['I bought these shoes again at 34,000', 'RECORD_COST_UPDATE', { product_name: 'shoes', new_cost_price: 34000 }],
  ['I restock 20 bags at 12k each', 'RECORD_COST_UPDATE', { product_name: 'bags', new_cost_price: 12000, quantity: 20 }],
  ['How many heels remain?', 'STOCK_QUERY', { product_name: 'heels' }],
  ['Check heels stock', 'STOCK_QUERY', { product_name: 'heels' }],
  ['This stock matter nko?', 'STOCK_QUERY', {}],
  ['How market be today?', 'DAILY_REPORT', {}],
  ['Who is my best customer?', 'CUSTOMER_QUERY', {}],
  ['What did Tunde buy?', 'CUSTOMER_HISTORY', { customer_name: 'Tunde' }],
];

for (const [message, intent, entities] of cases) test(message, () => {
  const result = fallbackClassify(message);
  assert.equal(result.intent, intent);
  assert.deepEqual(result.entities, entities);
});

test('missing, invalid, ambiguous and stock-exceeded states block read-back', () => {
  assert.equal(fallbackClassify('I sell one bag').validation.valid, false);
  assert.equal(fallbackClassify('Spent minus 5k').validation.valid, false);
  assert.ok(fallbackClassify('I bought these shoes again at 34,000', { productMatches: 2 }).validation.issues.includes('product_ambiguous'));
  assert.ok(fallbackClassify('I just sold two bags for 70k', { availableStock: 1 }).validation.issues.includes('quantity_exceeds_available_stock'));
});

test('price-change approval requires pending suggestion context', () => {
  assert.equal(fallbackClassify('Yes').intent, 'CONFIRM');
  assert.equal(fallbackClassify('Yes', { pendingPriceSuggestion: true }).intent, 'APPROVE_PRICE_CHANGE');
  assert.equal(fallbackClassify('No', { pendingPriceSuggestion: true }).intent, 'DENY');
  assert.equal(fallbackClassify('Maybe', { pendingPriceSuggestion: true }).intent, 'UNKNOWN');
});
