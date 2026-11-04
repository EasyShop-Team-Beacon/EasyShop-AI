'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { renderMessage } = require('./messages');

test('M14 exact English and Pidgin copy is preserved', () => {
  const data = { price: 45000, old: 33, new: 24, suggested: 48000 };
  assert.equal(renderMessage('M14', data, 'English'), 'Your current selling price is 45,000. Estimated gross margin has fallen from 33% to 24%. Would you like to update the price to 48,000?');
  assert.equal(renderMessage('M14', data, 'Nigerian Pidgin'), 'Your selling price now na 45,000. Your margin don drop from 33% to 24%. You want make I change price to 48,000?');
});

test('M16 exact order is preserved and optional warning leaves no trailing space', () => {
  const data = { date: '24 Oct 2026', sales: 70000, count: 2, profit: 22000, items: 'heels (2)', debts: 'none', warnings: '' };
  assert.equal(renderMessage('M16', data, 'English'), 'Market report — 24 Oct 2026. Sales: N70,000 (2). Profit after cost: N22,000. Low stock: heels (2). Owing you: none.');
  assert.equal(renderMessage('M16', data, 'Nigerian Pidgin'), 'Market report — 24 Oct 2026. Sales: N70,000 (2). Profit after cost: N22,000. We tin dey finish: heels (2). Who owe you: none.');
});

test('M17 and M18 fallback copy is present in both languages', () => {
  for (const language of ['English', 'Nigerian Pidgin']) {
    assert.ok(renderMessage('M17', {}, language).length > 10);
    assert.ok(renderMessage('M18', {}, language).length > 10);
  }
});
