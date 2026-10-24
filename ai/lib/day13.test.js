'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fallbackClassify } = require('./nlu');
const { EasyShopAiService } = require('./service');
const { renderMessage } = require('./messages');

const today = '2026-10-24T10:00:00Z';
const classify = async (text, { context }) => fallbackClassify(text, { ...context, now: today });

test('credit sale extracts dates and distinguishes product-naming from amount-only', () => {
  const cases = [
    ['Tunde owes 15k, pays end of month', '2026-10-31', null],
    ['Chidi owes 8k, pays next week', '2026-10-31', null],
    ['Ngozi owes 20k, pays on Friday', '2026-10-30', null],
    ['Tunde owes 15k for the bag, pays tomorrow', '2026-10-25', 'bag'],
  ];
  for (const [text, dueDate, product] of cases) {
    const result = fallbackClassify(text, { now: today });
    assert.equal(result.intent, 'RECORD_CREDIT_SALE', text);
    assert.equal(result.entities.due_date, dueDate, text);
    assert.equal(result.entities.product ?? null, product, text);
  }
});

test('credit-sale validation covers due date, phone and ambiguity', () => {
  const due = fallbackClassify('Tunde owes 15k', { now: today });
  assert.deepEqual(due.validation.issues, ['missing_due_date']);
  const phone = fallbackClassify('Tunde owes 15k, pays tomorrow', { now: today, customerPhoneMissing: true });
  assert.ok(phone.validation.issues.includes('missing_customer_phone'));
  const ambiguous = fallbackClassify('Tunde owes 15k for bag, pays tomorrow', { now: today, customerMatches: 2, productMatches: 2 });
  assert.ok(ambiguous.validation.issues.includes('customer_ambiguous'));
  assert.ok(ambiguous.validation.issues.includes('product_ambiguous'));
});

test('debt, supplier, customer and reminder variants classify deterministically', () => {
  for (const text of ['Tunde don pay', 'Tunde has paid', 'Tunde pay me', 'Tunde don settle', 'Tunde don clear']) {
    assert.equal(fallbackClassify(text).intent, 'MARK_DEBT_PAID', text);
  }
  const purchase = fallbackClassify('Bought 20 bags from Alaba Bags at 12k each, I owe 100k');
  assert.deepEqual(purchase.entities, { supplier: 'Alaba Bags', product: 'bags', quantity: 20, cost_per_unit: 12000, amount_owed: 100000 });
  assert.equal('total_cost' in purchase.entities, false);
  assert.equal(fallbackClassify('Who are my best customers?').intent, 'CUSTOMER_QUERY');
  assert.deepEqual(fallbackClassify('What did Tunde buy?').entities, { customer_name: 'Tunde' });
  assert.equal(fallbackClassify('Stop reminding Tunde').intent, 'PAUSE_REMINDER');
});

test('record-changing Tier 2 requests save only after Yes', async () => {
  const calls = [];
  const tier2Api = {
    createDebt: async (payload) => { calls.push(['debt', payload]); return { id: 1 }; },
    markDebtPaid: async (payload) => { calls.push(['paid', payload]); return { id: 2 }; },
    recordSupplierPurchase: async (payload) => { calls.push(['supplier', payload]); return { id: 3 }; },
    pauseReminder: async (payload) => { calls.push(['pause', payload]); return { id: 4 }; },
  };
  const messages = [
    'Tunde owes 15k, pays tomorrow', 'Tunde don pay',
    'Bought 20 bags from Alaba Bags at 12k each, I owe 100k', 'Stop reminding Tunde',
  ];
  for (let index = 0; index < messages.length; index += 1) {
    const service = new EasyShopAiService({ productsApi: {}, knowApi: {}, tier2Api, classify });
    const proposed = await service.handleText({ messageId: `p-${index}`, sellerId: `s-${index}`, text: messages[index] });
    assert.equal(proposed.saved, false);
    assert.equal(calls.length, index);
    const confirmed = await service.handleText({ messageId: `c-${index}`, sellerId: `s-${index}`, text: 'Yes' });
    assert.equal(confirmed.saved, true);
    assert.equal(calls.length, index + 1);
  }
});

test('customer queries do not ask for confirmation or mutate', async () => {
  const calls = [];
  const service = new EasyShopAiService({
    productsApi: {}, knowApi: {}, classify,
    tier2Api: {
      getTopCustomers: async () => { calls.push('top'); return [{ name: 'Tunde' }]; },
      getCustomerHistory: async ({ customer_name }) => { calls.push(customer_name); return []; },
    },
  });
  const top = await service.handleText({ messageId: 'q1', sellerId: 's', text: 'Who are my best customers?' });
  const history = await service.handleText({ messageId: 'q2', sellerId: 's', text: 'What did Tunde buy?' });
  assert.equal(top.query, true);
  assert.equal(history.query, true);
  assert.deepEqual(calls, ['top', 'Tunde']);
  assert.equal(service.tier2Flow.hasPending('s'), false);
});

test('provider outage fallback covers all six second-half intents', async () => {
  const examples = ['Tunde owes 15k, pays tomorrow', 'Tunde don pay', 'Bought 20 bags from Alaba Bags at 12k each', 'Who buy pass?', 'Wetin Tunde buy?', 'Make I no remind Tunde'];
  const intents = ['RECORD_CREDIT_SALE', 'MARK_DEBT_PAID', 'RECORD_SUPPLIER_PURCHASE', 'CUSTOMER_QUERY', 'CUSTOMER_HISTORY', 'PAUSE_REMINDER'];
  assert.deepEqual(examples.map((item) => fallbackClassify(item, { now: today }).intent), intents);
});

test('M15 copy is exact in English and Pidgin', () => {
  assert.equal(renderMessage('M15', { customer: 'Tunde', shop: 'EasyShop', amount: 15000 }, 'English'), 'Hello Tunde, this is a friendly reminder from EasyShop. Your payment of N15,000 is due today. Please send it when you can. Thank you!');
  assert.equal(renderMessage('M15', { customer: 'Tunde', shop: 'EasyShop', amount: 15000 }, 'Nigerian Pidgin'), 'Hello Tunde, na friendly reminder from EasyShop. Your N15,000 don reach due date today. Abeg send am when you fit. Thank you!');
});
