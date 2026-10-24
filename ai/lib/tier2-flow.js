'use strict';

const { renderMessage } = require('./messages');

const STATE_TTL_MS = 30 * 60 * 1000;

const MUTATIONS = Object.freeze({
  RECORD_CREDIT_SALE: ['createDebt', 'POST /api/v1/debts', 'CREDIT_SALE_READBACK'],
  MARK_DEBT_PAID: ['markDebtPaid', 'PATCH /api/v1/debts/:id/pay', 'DEBT_PAID_READBACK'],
  RECORD_SUPPLIER_PURCHASE: ['recordSupplierPurchase', 'POST /api/v1/supplier-purchases', 'SUPPLIER_PURCHASE_READBACK'],
  PAUSE_REMINDER: ['pauseReminder', 'PATCH /api/v1/debts/:id/cancel', 'PAUSE_REMINDER_READBACK'],
});

function safeFailure(error, language) {
  const key = String(error?.code ?? error?.status ?? '').toUpperCase();
  if (key.includes('NOT_FOUND') || key === '404') return renderMessage('TIER2_NOT_FOUND', {}, language);
  if (key.includes('NO_ACTIVE_DEBT')) return renderMessage('NO_ACTIVE_DEBT', {}, language);
  if (key.includes('MULTIPLE')) return renderMessage('MULTIPLE_MATCHES', {}, language);
  return renderMessage('TIER2_FAILED', {}, language);
}

class Tier2Flow {
  constructor({ tier2Api = {}, now = () => Date.now() } = {}) {
    this.tier2Api = tier2Api;
    this.now = now;
    this.pending = new Map();
  }

  hasPending(sellerId) { return this.pending.has(sellerId); }

  propose(sellerId, intent, entities, language = 'English', context = {}) {
    const [, , messageCode] = MUTATIONS[intent];
    this.pending.set(sellerId, { intent, entities, language, context, expiresAt: this.now() + STATE_TTL_MS });
    return { saved: false, pendingIntent: intent, message: renderMessage(messageCode, entities, language) };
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
    const [method, backendAction] = MUTATIONS[state.intent];
    if (typeof this.tier2Api[method] !== 'function') return { saved: false, backendAction, payload: state.entities, message: renderMessage('TIER2_FAILED', {}, state.language) };
    try {
      const data = await this.tier2Api[method](state.entities, state.context);
      this.pending.delete(sellerId);
      return { saved: true, confirmed: true, operation: state.intent, backendAction, payload: state.entities, data, message: renderMessage('RECORD_CONFIRMED', {}, state.language) };
    } catch (error) {
      this.pending.delete(sellerId);
      return { saved: false, confirmed: true, operation: state.intent, backendAction, payload: state.entities, message: safeFailure(error, state.language) };
    }
  }

  async query(intent, entities, language = 'English', context = {}) {
    const isTop = intent === 'CUSTOMER_QUERY';
    const method = isTop ? 'getTopCustomers' : 'getCustomerHistory';
    const backendAction = isTop ? 'GET /api/v1/customers/top' : 'GET /api/v1/customers/:id';
    try {
      const data = typeof this.tier2Api[method] === 'function' ? await this.tier2Api[method](entities, context) : null;
      return { saved: false, query: true, backendAction, payload: entities, data };
    } catch (error) {
      return { saved: false, query: true, backendAction, payload: entities, message: safeFailure(error, language) };
    }
  }
}

module.exports = { MUTATIONS, STATE_TTL_MS, Tier2Flow };
