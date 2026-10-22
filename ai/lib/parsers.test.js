'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDueDate, parseMoney, parseQuantity } = require('./parsers');

test('parses PRD 17.3 money formats', () => {
  assert.equal(parseMoney('45k'), 45000);
  assert.equal(parseMoney('N45,000'), 45000);
  assert.equal(parseMoney('₦45,000'), 45000);
  assert.equal(parseMoney('45,000 naira'), 45000);
  assert.equal(parseMoney('forty-five thousand'), 45000);
  assert.equal(parseMoney('45', { listingContext: true }), 45000);
});

test('parses PRD 17.3 quantities', () => {
  assert.equal(parseQuantity('10 pairs'), 10);
  assert.equal(parseQuantity('ten'), 10);
  assert.equal(parseQuantity('10'), 10);
});

test('parses Lagos-relative due dates', () => {
  const now = new Date('2026-10-22T12:00:00Z');
  assert.equal(parseDueDate('tomorrow', now), '2026-10-23');
  assert.equal(parseDueDate('next week', now), '2026-10-29');
  assert.equal(parseDueDate('on Friday', now), '2026-10-23');
  assert.equal(parseDueDate('end of month', now), '2026-10-31');
  assert.equal(parseDueDate('on Friday', new Date('2026-10-23T12:00:00Z')), '2026-10-30');
});
