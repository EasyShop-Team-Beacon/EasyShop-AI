'use strict';

const { renderMessage } = require('./messages');
const { parseMoney, parseQuantity } = require('./parsers');

const STATE_TTL_MS = 30 * 60 * 1000;

class ListFlow {
  constructor({ productsApi, settingsApi = {}, now = () => Date.now() }) {
    this.productsApi = productsApi;
    this.settingsApi = settingsApi;
    this.now = now;
    this.pending = new Map();
  }

  hasPending(sellerId) { return this.pending.has(sellerId); }
  getPending(sellerId) { return this.pending.get(sellerId) ?? null; }

  readBack(state) {
    if (state.type === 'EDIT_PRODUCT') {
      return renderMessage('EDIT_READBACK', { name: state.entities.product_name, field: state.entities.field, new_value: state.entities.new_value }, state.language);
    }
    if (state.type === 'ADD_STOCK') {
      return renderMessage('STOCK_READBACK', { name: state.entities.product_name, qty: state.entities.quantity }, state.language);
    }
    if (state.type === 'SET_FLOOR_PRICE') {
      const code = state.entities.negotiation_enabled === false ? 'NO_BARGAIN_READBACK' : 'FLOOR_READBACK';
      return renderMessage(code, { name: state.entities.product_name, ...state.entities }, state.language);
    }
    if (state.type === 'HIDE_PRODUCT') {
      return renderMessage('HIDE_READBACK', { name: state.entities.product_name }, state.language);
    }
    if (state.type === 'SET_TARGET_MARGIN') {
      return renderMessage('TARGET_MARGIN_READBACK', { margin: state.entities.target_margin_percent }, state.language);
    }
    const message = renderMessage('M2', { name: state.entities.product_name, price: state.entities.selling_price_ngn, cost: state.entities.cost_price_ngn, qty: state.entities.quantity }, state.language);
    return state.warnings.includes('cost_above_selling_price_warning') ? `${message} ${renderMessage('COST_WARNING', {}, state.language)}` : message;
  }

  store(sellerId, state) {
    const pending = { warnings: [], context: {}, ...state, awaitingCorrection: false, expiresAt: this.now() + STATE_TTL_MS };
    this.pending.set(sellerId, pending);
    return { message: this.readBack(pending), saved: false, pendingIntent: pending.type };
  }

  propose(sellerId, entities, language = 'English', warnings = [], context = {}) {
    return { code: 'M2', ...this.store(sellerId, { type: 'LIST_PRODUCT', entities, language, warnings, context }) };
  }

  proposeEdit(sellerId, entities, language = 'English', context = {}) {
    return this.store(sellerId, { type: 'EDIT_PRODUCT', entities, language, context });
  }

  proposeAddStock(sellerId, entities, language = 'English', context = {}) {
    return this.store(sellerId, { type: 'ADD_STOCK', entities, language, context });
  }

  proposeFloor(sellerId, entities, language = 'English', context = {}) {
    return this.store(sellerId, { type: 'SET_FLOOR_PRICE', entities, language, context });
  }

  proposeHide(sellerId, entities, language = 'English', context = {}) {
    return this.store(sellerId, { type: 'HIDE_PRODUCT', entities, language, context });
  }

  proposeTargetMargin(sellerId, entities, language = 'English', context = {}) {
    return this.store(sellerId, { type: 'SET_TARGET_MARGIN', entities, language, context });
  }

  applyCorrection(sellerId, text) {
    const state = this.pending.get(sellerId);
    if (!state?.awaitingCorrection || state.type !== 'LIST_PRODUCT') return null;
    const value = String(text).trim();
    const updates = {};
    const selling = value.match(/(?:selling\s+price|sell(?:ing)?)(?:\s+price)?\s*(?:is|na|to)?\s*(.+)$/i);
    const cost = value.match(/cost(?:\s+price)?\s*(?:is|na|to)?\s*(.+)$/i);
    const quantity = value.match(/(?:quantity|stock)\s*(?:is|na|to)?\s*(.+)$/i);
    const name = value.match(/(?:name|product(?:\s+name)?)\s*(?:is|na|to)?\s*(.+)$/i);
    if (selling) updates.selling_price_ngn = parseMoney(selling[1], { listingContext: true });
    else if (cost) updates.cost_price_ngn = parseMoney(cost[1], { listingContext: true });
    else if (quantity) updates.quantity = parseQuantity(quantity[1]);
    else if (name) updates.product_name = name[1].trim();
    if (Object.keys(updates).length === 0 || Object.values(updates).some((item) => item == null || item === '')) return null;
    state.entities = { ...state.entities, ...updates };
    state.awaitingCorrection = false;
    state.expiresAt = this.now() + STATE_TTL_MS;
    return { message: this.readBack(state), saved: false, corrected: true, pendingIntent: state.type };
  }

  async requestFlyer(productId) {
    if (!this.productsApi.createFlyer) return null;
    let lastError;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try { return await this.productsApi.createFlyer(productId); } catch (error) { lastError = error; }
    }
    return { status: 'pending', error: lastError?.message ?? 'Flyer generation failed' };
  }

  async handle(sellerId, intent) {
    const state = this.pending.get(sellerId);
    if (intent === 'CANCEL') {
      this.pending.delete(sellerId);
      return { message: renderMessage('CANCELLED', {}, state?.language), saved: false };
    }
    if (!state) return { message: renderMessage('STALE_CONFIRM'), saved: false };
    if (state.expiresAt <= this.now()) {
      this.pending.delete(sellerId);
      return { message: renderMessage('EXPIRED_CONFIRM', {}, state.language), saved: false };
    }
    if (intent === 'DENY') {
      state.awaitingCorrection = true;
      return { message: renderMessage('CORRECTION_QUESTION', {}, state.language), saved: false };
    }
    if (intent !== 'CONFIRM') return { message: renderMessage('M17', {}, state.language), saved: false };

    if (state.type === 'EDIT_PRODUCT') {
      const product = await this.productsApi.update(state.context.productId, state.entities);
      this.pending.delete(sellerId);
      return { saved: true, operation: state.type, product, message: renderMessage('EDIT_SAVED', { name: state.entities.product_name }, state.language) };
    }
    if (state.type === 'ADD_STOCK') {
      const product = await this.productsApi.addStock(state.context.productId, state.entities.quantity);
      this.pending.delete(sellerId);
      return { saved: true, operation: state.type, product, message: renderMessage('STOCK_SAVED', { name: state.entities.product_name, qty: state.entities.quantity }, state.language) };
    }
    if (state.type === 'SET_FLOOR_PRICE') {
      const change = {
        floor_price_ngn: state.entities.floor_price_ngn,
        negotiation_enabled: state.entities.negotiation_enabled,
        max_counter_offers: state.entities.max_counter_offers ?? 2,
      };
      const product = await this.productsApi.update(state.context.productId, change);
      this.pending.delete(sellerId);
      return { saved: true, operation: state.type, product, message: renderMessage('FLOOR_SAVED', { name: state.entities.product_name }, state.language) };
    }
    if (state.type === 'HIDE_PRODUCT') {
      const product = await this.productsApi.update(state.context.productId, { status: 'Hidden' });
      this.pending.delete(sellerId);
      return { saved: true, operation: state.type, product, message: renderMessage('HIDE_SAVED', { name: state.entities.product_name }, state.language) };
    }
    if (state.type === 'SET_TARGET_MARGIN') {
      if (typeof this.settingsApi.setTargetMargin !== 'function') {
        return { saved: false, operation: state.type, message: renderMessage('TARGET_MARGIN_FAILED', {}, state.language) };
      }
      const setting = await this.settingsApi.setTargetMargin(state.entities.target_margin_percent, state.context);
      this.pending.delete(sellerId);
      return { saved: true, operation: state.type, setting, message: renderMessage('TARGET_MARGIN_SAVED', { margin: state.entities.target_margin_percent }, state.language) };
    }

    const product = await this.productsApi.create(state.entities);
    const photoUrls = state.context.photoUrls ?? [];
    const photos = photoUrls.length > 0 && this.productsApi.addPhotos ? await this.productsApi.addPhotos(product.id, photoUrls) : null;
    const flyer = await this.requestFlyer(product.id);
    this.pending.delete(sellerId);
    const data = { name: product.name ?? state.entities.product_name, price: product.selling_price_ngn ?? state.entities.selling_price_ngn, qty: product.quantity ?? state.entities.quantity, catalog_url: product.catalog_url };
    const messages = [renderMessage('M3', data, state.language), renderMessage('M4', data, state.language), renderMessage('M5', data, state.language)];
    if (flyer?.url) messages.push(renderMessage('FLYER_READY', { flyer_url: flyer.url }, state.language));
    else if (flyer?.status === 'pending') messages.push(renderMessage('FLYER_PENDING', {}, state.language));
    if (state.warnings.includes('photo_missing_warning')) messages.push(renderMessage('PHOTO_WARNING', {}, state.language));
    return { saved: true, operation: state.type, product, photos, flyer, messages };
  }
}

module.exports = { ListFlow, STATE_TTL_MS };
