'use strict';

const { renderMessage } = require('./messages');

const STATE_TTL_MS = 30 * 60 * 1000;

class ListFlow {
  constructor({ productsApi, now = () => Date.now() }) {
    this.productsApi = productsApi;
    this.now = now;
    this.pending = new Map();
  }

  propose(sellerId, entities, language = 'English', warnings = []) {
    this.pending.set(sellerId, { entities, language, warnings, expiresAt: this.now() + STATE_TTL_MS });
    const readBack = renderMessage('M2', { name: entities.product_name, price: entities.selling_price_ngn, cost: entities.cost_price_ngn, qty: entities.quantity }, language);
    const costWarning = warnings.includes('cost_above_selling_price_warning')
      ? ` ${renderMessage('COST_WARNING', {}, language)}`
      : '';
    return { code: 'M2', message: `${readBack}${costWarning}`, saved: false };
  }

  async handle(sellerId, intent) {
    const state = this.pending.get(sellerId);
    if (intent === 'CANCEL') { this.pending.delete(sellerId); return { message: 'Cancelled.', saved: false }; }
    if (!state) return { message: renderMessage('STALE_CONFIRM'), saved: false };
    if (state.expiresAt <= this.now()) { this.pending.delete(sellerId); return { message: renderMessage('EXPIRED_CONFIRM', {}, state.language), saved: false }; }
    if (intent === 'DENY') return { message: state.language === 'Nigerian Pidgin' ? 'Which detail no correct: name, selling price, cost price or quantity?' : 'Which detail is wrong: name, selling price, cost price or quantity?', saved: false };
    if (intent !== 'CONFIRM') return { message: renderMessage('M17', {}, state.language), saved: false };
    const product = await this.productsApi.create(state.entities);
    this.pending.delete(sellerId);
    const data = { name: product.name ?? state.entities.product_name, price: product.selling_price_ngn ?? state.entities.selling_price_ngn, qty: product.quantity ?? state.entities.quantity, catalog_url: product.catalog_url };
    const messages = [renderMessage('M3', data, state.language), renderMessage('M4', data, state.language), renderMessage('M5', data, state.language)];
    if (state.warnings.includes('photo_missing_warning')) messages.push(renderMessage('PHOTO_WARNING', {}, state.language));
    return { saved: true, product, messages };
  }
}

module.exports = { ListFlow, STATE_TTL_MS };
