'use strict';

const assert = require('node:assert/strict');
const { fallbackClassify } = require('./lib/nlu');
const { renderMessage } = require('./lib/messages');

// Acceptance oracle only. Production margin/report calculations remain Backend-owned.
function halfUp(value) { return Math.floor(value + 0.5); }

const oldMargin = halfUp(((45000 - 30000) / 45000) * 100);
const newMargin = halfUp(((45000 - 34000) / 45000) * 100);
const exactPrice = 34000 / (1 - 0.30);
const suggestedPrice = Math.floor(exactPrice / 1000) * 1000;
const suggestedMargin = ((suggestedPrice - 34000) / suggestedPrice) * 100;
assert.deepEqual({ oldMargin, newMargin, suggestedPrice }, { oldMargin: 33, newMargin: 24, suggestedPrice: 48000 });
assert.ok(suggestedMargin >= 29);

const costUpdate = fallbackClassify('I bought these shoes again at 34,000');
assert.equal(costUpdate.intent, 'RECORD_COST_UPDATE');
assert.deepEqual(costUpdate.entities, { product_name: 'shoes', new_cost_price: 34000 });
assert.equal(renderMessage('M14', { price: 45000, old: 33, new: 24, suggested: 48000 }, 'English'), 'Your current selling price is 45,000. Estimated gross margin has fallen from 33% to 24%. Would you like to update the price to 48,000?');
assert.equal(fallbackClassify('Yes', { pendingPriceSuggestion: true }).intent, 'APPROVE_PRICE_CHANGE');

const reportIntent = fallbackClassify('How market be today?');
assert.equal(reportIntent.intent, 'DAILY_REPORT');
assert.deepEqual(reportIntent.entities, {});
const reportPayload = { date: '24 Oct 2026', sales: 145000, count: 4, profit: 45000, items: 'heels (2)', debts: 'Tunde N10,000 overdue', warnings: 'Price review pending for shoes.' };
assert.equal(renderMessage('M16', reportPayload, 'English'), 'Market report — 24 Oct 2026. Sales: N145,000 (4). Profit after cost: N45,000. Low stock: heels (2). Owing you: Tunde N10,000 overdue. Price review pending for shoes.');
assert.equal(renderMessage('M16', reportPayload, 'Nigerian Pidgin'), 'Market report — 24 Oct 2026. Sales: N145,000 (4). Profit after cost: N45,000. We tin dey finish: heels (2). Who owe you: Tunde N10,000 overdue. Price review pending for shoes.');

console.log('[know-contracts] PRD 17.9 AI input/approval and test-only arithmetic oracle passed exactly');
console.log('[know-contracts] PRD 17.10 DAILY_REPORT classification and Backend-filled M16 fixture passed exactly');
