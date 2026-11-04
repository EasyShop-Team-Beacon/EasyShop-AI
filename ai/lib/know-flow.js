'use strict';

const { renderMessage } = require('./messages');

const STATE_TTL_MS = 30 * 60 * 1000;

class KnowFlow {
  constructor({ knowApi = {}, now = () => Date.now() } = {}) {
    this.knowApi = knowApi;
    this.now = now;
    this.pending = new Map();
  }

  getPending(sellerId) { return this.pending.get(sellerId) ?? null; }
  hasPending(sellerId) { return this.pending.has(sellerId); }

  propose(sellerId, intent, entities, language = 'English', context = {}) {
    const state = { intent, entities, language, context, expiresAt: this.now() + STATE_TTL_MS };
    this.pending.set(sellerId, state);
    const code = intent === 'RECORD_SALE' ? 'SALE_READBACK' : intent === 'RECORD_EXPENSE' ? 'EXPENSE_READBACK' : 'COST_UPDATE_READBACK';
    return { saved: false, pendingIntent: intent, message: renderMessage(code, entities, language) };
  }

  async confirm(sellerId, intent) {
    const state = this.pending.get(sellerId);
    if (!state) return { saved: false, message: renderMessage('STALE_CONFIRM') };
    if (state.expiresAt <= this.now()) {
      this.pending.delete(sellerId);
      return { saved: false, message: renderMessage('EXPIRED_CONFIRM', {}, state.language) };
    }
    if (intent === 'DENY' || intent === 'CANCEL') {
      this.pending.delete(sellerId);
      return { saved: false, cancelled: true, message: renderMessage('CANCELLED', {}, state.language) };
    }
    if (intent !== 'CONFIRM') return { saved: false, message: renderMessage('M17', {}, state.language) };

    const handlers = {
      RECORD_SALE: ['recordSale', 'POST /api/v1/sales'],
      RECORD_EXPENSE: ['recordExpense', 'POST /api/v1/expenses'],
      RECORD_COST_UPDATE: ['updateCost', 'POST /api/v1/products/:id/cost'],
    };
    const [method, backendAction] = handlers[state.intent];
    const data = typeof this.knowApi[method] === 'function'
      ? await this.knowApi[method](state.entities, state.context)
      : null;
    this.pending.delete(sellerId);
    return { saved: Boolean(data), confirmed: true, operation: state.intent, backendAction, payload: state.entities, data, message: renderMessage('RECORD_CONFIRMED', {}, state.language) };
  }

  async query(intent, entities, language = 'English', context = {}) {
    if (intent === 'DAILY_REPORT') {
      const report = typeof this.knowApi.getDailyReport === 'function' ? await this.knowApi.getDailyReport(context) : null;
      return { saved: false, query: true, backendAction: 'GET /api/v1/reports/daily', payload: {}, data: report, message: report ? renderMessage('M16', report, language) : null };
    }
    const stock = typeof this.knowApi.getStock === 'function' ? await this.knowApi.getStock(entities.product_name ?? null, context) : null;
    return { saved: false, query: true, backendAction: 'READ products table', payload: entities, data: stock };
  }

  approval(entities, context = {}) {
    return { saved: false, approved: true, backendAction: 'PUT /api/v1/products/:id', payload: { confirmation: entities.confirmation === true, suggestion_id: context.priceSuggestionId ?? null } };
  }
}

module.exports = { KnowFlow, STATE_TTL_MS };
