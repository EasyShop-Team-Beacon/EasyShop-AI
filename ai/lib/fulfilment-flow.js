'use strict';

const { renderMessage } = require('./messages');

const STATE_TTL_MS = 30 * 60 * 1000;

class FulfilmentFlow {
  constructor({ ordersApi = {}, now = () => Date.now() }) {
    this.ordersApi = ordersApi;
    this.now = now;
    this.pending = new Map();
  }

  hasPending(sellerId) { return this.pending.has(sellerId); }

  proposeDispatch(sellerId, entities, language = 'English') {
    const state = { type: 'MARK_DISPATCHED', entities, language, expiresAt: this.now() + STATE_TTL_MS };
    this.pending.set(sellerId, state);
    return {
      saved: false,
      pendingIntent: state.type,
      message: renderMessage('DISPATCH_READBACK', { id: entities.order_id }, language),
    };
  }

  async confirm(sellerId, intent) {
    const state = this.pending.get(sellerId);
    if (intent === 'CANCEL') {
      this.pending.delete(sellerId);
      return { saved: false, message: renderMessage('CANCELLED', {}, state?.language) };
    }
    if (!state) return { saved: false, message: renderMessage('STALE_CONFIRM') };
    if (state.expiresAt <= this.now()) {
      this.pending.delete(sellerId);
      return { saved: false, message: renderMessage('EXPIRED_CONFIRM', {}, state.language) };
    }
    if (intent === 'DENY') {
      this.pending.delete(sellerId);
      return { saved: false, message: renderMessage('DISPATCH_CANCELLED', {}, state.language) };
    }
    if (intent !== 'CONFIRM') return { saved: false, message: renderMessage('M17', {}, state.language) };
    if (typeof this.ordersApi.markDispatched !== 'function') {
      return { saved: false, operation: state.type, message: renderMessage('DISPATCH_FAILED', {}, state.language) };
    }
    try {
      const order = await this.ordersApi.markDispatched(state.entities.order_id);
      this.pending.delete(sellerId);
      return { saved: true, operation: state.type, order, message: renderMessage('DISPATCH_SAVED', { id: state.entities.order_id }, state.language) };
    } catch (error) {
      this.pending.delete(sellerId);
      const status = String(error?.code ?? error?.status ?? '').toUpperCase();
      const message = status.includes('NOT_PAID') || status.includes('PENDING_PAYMENT')
        ? 'That order is not paid yet, so it cannot be marked as dispatched.'
        : status.includes('CANCEL') ? 'That order is cancelled and cannot be dispatched.'
          : status.includes('ALREADY') ? `Order #${state.entities.order_id} is already marked as dispatched.`
            : status.includes('NOT_FOUND') || status === '404' ? `I cannot find order #${state.entities.order_id}.`
              : renderMessage('DISPATCH_FAILED', {}, state.language);
      return { saved: false, operation: state.type, message };
    }
  }
}

module.exports = { FulfilmentFlow, STATE_TTL_MS };
