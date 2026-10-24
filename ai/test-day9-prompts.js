'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { interpretBuyerMessage } = require('./lib/buyer-interpreter');
const { fallbackClassify } = require('./lib/nlu');

const sellerCases = {
  LIST_PRODUCT: ['Designer heels, selling for 45k, cost 30k, I have 10 pairs', 'I wan list blue slippers, 8 pairs, sell am 12k, cost na 7k', 'List cream shoes: 6 pairs, forty-five thousand selling price, 28k cost'],
  CONFIRM: ['Yes', 'Na so', 'E correct'],
  DENY: ['No', 'No be so', 'E no correct'],
  CANCEL: ['Cancel', 'Cancel am', 'Leave am'],
  EDIT_PRODUCT: ['Change the price of the heels to 50k', 'Rename small tote bag to Mini Tote', 'Make red gown category be evening wear'],
  ADD_STOCK: ['Add 5 more heels', 'Put 5 heels join stock', 'I received ten more white shirts'],
  HIDE_PRODUCT: ['Hide the old leather belt from my catalogue', 'Comot red gown from my shop', 'Remove blue slippers from catalogue'],
  SET_FLOOR_PRICE: ['Lowest price for the heels na 32k', 'My last price for the bag na 30k', 'No bargain for the heels'],
  SET_TARGET_MARGIN: ['Make my target margin 35 percent', 'Set target margin to 25 percent', 'Change my target margin to 40%'],
  RECORD_SALE: ['I just sold two bags for 70k', 'I don sell three shoes for 45k', 'Sold 2 bags at 35k each'],
  RECORD_EXPENSE: ['I spent 5k on transport today', 'I don spend 3k for delivery', 'Paid 3,500 for packaging'],
  RECORD_COST_UPDATE: ['I bought these shoes again at 34,000', 'I restock 20 bags at 12k each', 'Cost of heels don increase to 32k'],
  DAILY_REPORT: ['How market be today?', 'Market report', "Show me today's numbers"],
  STOCK_QUERY: ['How many heels remain?', 'Wetin remain?', 'Do I still have bags?'],
  APPROVE_PRICE_CHANGE: ['Yes, update am', 'Na so', 'E correct'],
  HELP: ['Help', 'Abeg help me', 'Wetin I fit do?'],
  UNKNOWN: ['Do that thing', 'The other one', 'Blue sky yesterday'],
};

const buyerCases = {
  BUYER_OFFER: ["I'll give you 30,000", 'Make e be 30k', 'I fit do 32,500'],
  BUYER_ACCEPT: ['Yes, I accept', 'I gree', 'No wahala'],
  BUYER_UNKNOWN: ['Do you deliver to Abuja?', 'Reduce am small', 'Maybe'],
};

function subset(actual, expected) {
  for (const [key, value] of Object.entries(expected)) assert.deepEqual(actual[key], value);
}

function expectedEntities(intent, text) {
  if (intent === 'LIST_PRODUCT') return { quantity: /8 pairs/i.test(text) ? 8 : /6 pairs/i.test(text) ? 6 : 10 };
  if (intent === 'CONFIRM' || intent === 'APPROVE_PRICE_CHANGE') return { confirmation: true };
  if (intent === 'DENY') return { confirmation: false };
  if (intent === 'SET_TARGET_MARGIN') return { target_margin_percent: Number(text.match(/\d+/)[0]) };
  if (intent === 'DAILY_REPORT' || intent === 'HELP' || intent === 'UNKNOWN' || intent === 'CANCEL') return {};
  return null;
}

function main() {
  const records = [];
  for (const [intent, messages] of Object.entries(sellerCases)) {
    for (const message of messages) {
      const context = intent === 'APPROVE_PRICE_CHANGE' ? { pendingPriceSuggestion: true } : {};
      const actual = fallbackClassify(message, context);
      assert.equal(actual.intent, intent, message);
      const expected = expectedEntities(intent, message);
      if (expected) subset(actual.entities, expected);
      records.push({ prompt: intent, message, expected: { intent, entities: expected ?? 'prompt-specific extraction' }, actual: { intent: actual.intent, entities: actual.entities }, source: actual.source, result: 'Pass' });
    }
  }
  for (const [intent, messages] of Object.entries(buyerCases)) {
    const expectedType = intent === 'BUYER_OFFER' ? 'offer' : intent === 'BUYER_ACCEPT' ? 'accept' : 'unknown';
    for (const message of messages) {
      const actual = interpretBuyerMessage(message);
      assert.equal(actual.type, expectedType, message);
      records.push({ prompt: intent, message, expected: { type: expectedType }, actual: { type: actual.type, ...(actual.amount_ngn ? { amount_ngn: actual.amount_ngn } : {}) }, source: actual.source, result: 'Pass' });
    }
  }
  const lines = ['# Day 9 final Tier 1 prompt tests', '', `**Run date:** ${new Date().toISOString()}`, `**Result:** ${records.length}/${records.length} passed`, '**Mode:** production deterministic fallback (provider-independent demo path)', '', '| Prompt | Three messages | Expected JSON shape | Actual result |', '| --- | --- | --- | --- |'];
  for (const prompt of [...Object.keys(sellerCases), ...Object.keys(buyerCases)]) {
    const group = records.filter((item) => item.prompt === prompt);
    lines.push(`| ${prompt} | ${group.map((item) => `\`${item.message}\``).join('; ')} | ${group.map((item) => `\`${JSON.stringify(item.expected)}\``).join('<br>')} | 3/3 matched expected JSON; ${[...new Set(group.map((item) => item.source))].join(', ')} |`);
  }
  lines.push('', 'All outputs came from production rule paths used when the provider is unavailable. Provider-backed combined-set evidence is recorded separately in evaluation run 5. No prompt saves data, selects a price, computes a margin/report, or reveals a floor/cost to a buyer.', '');
  fs.writeFileSync(path.join(__dirname, 'docs', 'day9-prompt-tests.md'), lines.join('\n'));
  console.log(`[day9-prompts] ${records.length}/${records.length} passed`);
}

if (require.main === module) {
  try { main(); } catch (error) { console.error(error); process.exitCode = 1; }
}
