'use strict';

const SMALL = Object.freeze({
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90,
});

function wordsToNumber(value) {
  const tokens = String(value).toLowerCase().replace(/-/g, ' ').split(/\s+/).filter(Boolean);
  let total = 0;
  let current = 0;
  let seen = false;
  for (const token of tokens) {
    if (Object.hasOwn(SMALL, token)) { current += SMALL[token]; seen = true; }
    else if (token === 'hundred') { current = Math.max(current, 1) * 100; seen = true; }
    else if (token === 'thousand') { total += Math.max(current, 1) * 1000; current = 0; seen = true; }
    else return null;
  }
  return seen ? total + current : null;
}

function parseMoney(value, { listingContext = false } = {}) {
  const text = String(value).trim().toLowerCase().replace(/₦/g, 'n');
  const compact = text.match(/(?:\bn\s*)?(\d[\d,]*(?:\.\d+)?)\s*k\b/i);
  if (compact) return Math.round(Number(compact[1].replace(/,/g, '')) * 1000);
  const explicit = text.match(/(?:\bn\s*)?(\d[\d,]*)\s*(?:naira\b)?/i);
  if (explicit) {
    const number = Number(explicit[1].replace(/,/g, ''));
    if (!Number.isFinite(number)) return null;
    if (listingContext && number > 0 && number < 1000 && !/[n₦]|naira|,/i.test(text)) return number * 1000;
    return number;
  }
  const wordMatch = text.match(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand)(?:[ -]+(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand))*\b/i);
  return wordMatch ? wordsToNumber(wordMatch[0]) : null;
}

function parseQuantity(value) {
  const text = String(value).toLowerCase();
  const digit = text.match(/\b(\d+)\b/);
  if (digit) return Number(digit[1]);
  const words = text.match(/\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[ -]+(?:one|two|three|four|five|six|seven|eight|nine))*\b/);
  return words ? wordsToNumber(words[0]) : null;
}

function lagosDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return { year: Number(lookup.year), month: Number(lookup.month), day: Number(lookup.day) };
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function parseDueDate(phrase, now = new Date()) {
  const text = String(phrase).toLowerCase().trim();
  const { year, month, day } = lagosDateParts(now);
  const base = new Date(Date.UTC(year, month - 1, day));
  if (text.includes('tomorrow')) { base.setUTCDate(base.getUTCDate() + 1); return isoDate(base); }
  if (text.includes('next week')) { base.setUTCDate(base.getUTCDate() + 7); return isoDate(base); }
  if (/\bend of (?:the )?month\b/.test(text)) return isoDate(new Date(Date.UTC(year, month, 0)));
  if (/\b(?:on |this |next )?friday\b/.test(text)) {
    const days = ((5 - base.getUTCDay() + 7) % 7) || 7;
    base.setUTCDate(base.getUTCDate() + days);
    return isoDate(base);
  }
  const inDays = text.match(/\bin\s+(\d+)\s+days?\b/);
  if (inDays) {
    base.setUTCDate(base.getUTCDate() + Number(inDays[1]));
    return isoDate(base);
  }
  return null;
}

module.exports = { parseDueDate, parseMoney, parseQuantity, wordsToNumber };
