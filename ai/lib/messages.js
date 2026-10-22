'use strict';

function formatNaira(value) {
  return Number(value).toLocaleString('en-NG');
}

const COPY = Object.freeze({
  en: Object.freeze({
    M17: "I did not understand that. Please tell me what you would like to do.",
    M18: "I could not hear that clearly. Please send the voice note again or type your message.",
    LONG_VOICE: 'Please keep voice notes under one minute.',
    STALE_CONFIRM: 'There is nothing waiting. What would you like to do?',
    EXPIRED_CONFIRM: 'That request expired. Please send it again.',
    COST_WARNING: 'Warning: cost is more than the selling price. Please check it carefully before you confirm.',
    PHOTO_WARNING: 'Your listing was saved without a photo. Adding a photo can help it sell.',
  }),
  pg: Object.freeze({
    M17: 'I no understand that one. Abeg tell me wetin you want do.',
    M18: 'I no hear that one well. Abeg send the voice note again or type am.',
    LONG_VOICE: 'Please keep voice notes under one minute.',
    STALE_CONFIRM: 'Nothing dey wait for confirmation. Wetin you want do?',
    EXPIRED_CONFIRM: 'That request don expire. Abeg send am again.',
    COST_WARNING: 'Warning: cost pass selling price. Abeg check am well before you confirm.',
    PHOTO_WARNING: 'Your listing save without photo. Photo fit help am sell better.',
  }),
});

function languageKey(language) {
  return /pidgin|\bpg\b/i.test(language ?? '') ? 'pg' : 'en';
}

function renderMessage(code, data = {}, language = 'English') {
  const key = languageKey(language);
  const price = formatNaira(data.selling_price_ngn ?? data.price ?? 0);
  const cost = formatNaira(data.cost_price_ngn ?? data.cost ?? 0);
  const values = { ...data, price, cost };
  const templates = {
    M2: key === 'pg'
      ? 'I hear: {name}, sell N{price}, cost N{cost}, stock {qty}. E correct? Reply Yes or No.'
      : 'I heard: {name}, sell N{price}, cost N{cost}, stock {qty}. Correct? Reply Yes or No.',
    M3: key === 'pg'
      ? 'E don land ☑ {name} dey live: {catalog_url}'
      : 'Done ☑ {name} is live: {catalog_url}',
    M4: key === 'pg'
      ? "You want make buyers bargain? Tell me the lowest price for {name}, or talk 'No bargain'."
      : "Want buyers to bargain? Tell me your lowest price for {name}, or say 'No bargain'.",
    M5: key === 'pg'
      ? '☑ {name} — N{price}. {qty} remain. Tap link make you order: {catalog_url}'
      : '☑ {name} — N{price}. Only {qty} available. Tap link to order: {catalog_url}',
    ...COPY[key],
  };
  const template = templates[code];
  if (!template) throw new Error(`Unknown message code: ${code}`);
  return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
}

module.exports = { COPY, formatNaira, languageKey, renderMessage };
