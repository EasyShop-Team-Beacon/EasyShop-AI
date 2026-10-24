'use strict';

const { MessageDedupe } = require('./dedupe');
const { ListFlow } = require('./list-flow');
const { KnowFlow } = require('./know-flow');
const { renderMessage } = require('./messages');
const { classifyWithProvider } = require('./nlu');
const { transcribeVoiceNote } = require('./transcription');

class EasyShopAiService {
  constructor({ productsApi, knowApi, classify = classifyWithProvider, transcribe = transcribeVoiceNote, answerInterruption = async ({ language }) => renderMessage('M17', {}, language), nluLogger = () => {}, now }) {
    this.classify = classify;
    this.transcribe = transcribe;
    this.nluLogger = nluLogger;
    this.answerInterruption = answerInterruption;
    this.flow = new ListFlow({ productsApi, now });
    this.knowFlow = new KnowFlow({ knowApi, now });
    this.dedupe = new MessageDedupe();
  }

  async handleText({ messageId, sellerId, text, language = null, context = {} }) {
    if (this.dedupe.has(messageId)) return this.dedupe.get(messageId);
    const pending = this.flow.getPending(sellerId);
    if (pending?.awaitingCorrection && !/^\s*(?:yes|no|cancel|na so|e correct|no be so|e no correct)\b/i.test(text)) {
      const correction = this.flow.applyCorrection(sellerId, text);
      if (correction) return this.dedupe.remember(messageId, correction);
    }
    const nlu = await this.classify(text, { context, logger: this.nluLogger });
    const responseLanguage = language ?? nlu.language ?? 'English';
    let result;
    if (['CONFIRM', 'DENY', 'CANCEL'].includes(nlu.intent) && this.knowFlow.hasPending(sellerId)) result = await this.knowFlow.confirm(sellerId, nlu.intent);
    else if (['CONFIRM', 'DENY', 'CANCEL'].includes(nlu.intent)) result = await this.flow.handle(sellerId, nlu.intent);
    else if (this.flow.hasPending(sellerId) && !['LIST_PRODUCT', 'EDIT_PRODUCT', 'ADD_STOCK', 'SET_FLOOR_PRICE'].includes(nlu.intent)) {
      const answer = await this.answerInterruption({ nlu, text, language: responseLanguage, context });
      result = { saved: false, parked: true, message: `${answer} ${renderMessage('CONTINUE_PENDING', {}, responseLanguage)}`, nlu };
    }
    else if (nlu.action === 'REPEAT_REPHRASE_OR_TYPE') result = { saved: false, message: renderMessage('M18', {}, responseLanguage), nlu };
    else if (nlu.action === 'CLARIFY_THEN_CONFIRM') result = { saved: false, message: 'Please clarify the product or missing detail first.', nlu };
    else if (nlu.validation && !nlu.validation.valid) result = { saved: false, message: this.validationMessage(nlu.validation.issues, nlu.entities, context, nlu.intent), nlu };
    else if (nlu.intent === 'LIST_PRODUCT') {
      result = { ...this.flow.propose(sellerId, nlu.entities, responseLanguage, nlu.validation.issues, context), nlu, warnings: nlu.validation.issues };
    } else if (nlu.intent === 'EDIT_PRODUCT') {
      result = { ...this.flow.proposeEdit(sellerId, nlu.entities, responseLanguage, context), nlu };
    } else if (nlu.intent === 'ADD_STOCK') {
      result = { ...this.flow.proposeAddStock(sellerId, nlu.entities, responseLanguage, context), nlu };
    } else if (nlu.intent === 'SET_FLOOR_PRICE') {
      result = { ...this.flow.proposeFloor(sellerId, nlu.entities, responseLanguage, context), nlu };
    } else if (['RECORD_SALE', 'RECORD_EXPENSE', 'RECORD_COST_UPDATE'].includes(nlu.intent)) {
      result = { ...this.knowFlow.propose(sellerId, nlu.intent, nlu.entities, responseLanguage, context), nlu };
    } else if (['DAILY_REPORT', 'STOCK_QUERY'].includes(nlu.intent)) {
      result = { ...await this.knowFlow.query(nlu.intent, nlu.entities, responseLanguage, context), nlu };
    } else if (nlu.intent === 'APPROVE_PRICE_CHANGE') {
      result = { ...this.knowFlow.approval(nlu.entities, context), nlu };
    } else result = { saved: false, message: renderMessage('M17', {}, responseLanguage), nlu };
    return this.dedupe.remember(messageId, result);
  }

  async handleVoice(options) {
    const transcription = await this.transcribe({ ...options, logger: options.logger ?? this.nluLogger });
    if (!transcription.ok) return transcription;
    return this.handleText({ ...options, text: transcription.transcript });
  }

  validationMessage(issues, entities, context = {}, intent = null) {
    if (issues.includes('product_ambiguous')) return 'Which product do you mean? Please choose one.';
    if (issues.includes('product_not_found')) return `I cannot find ${entities.product_name ?? 'that product'}. Say 'list' to add it.`;
    if (issues.includes('floor_missing_zero_or_negative')) return 'Please provide a floor price greater than zero.';
    if (issues.includes('max_counter_offers_out_of_range')) return 'Counter offers must be 1 or 2. Please choose one.';
    if (issues.includes('floor_above_selling_price') && context.existingFloorPrice == null) return 'The lowest price cannot be above the selling price. Please enter another amount.';
    if (issues.includes('quantity_exceeds_available_stock')) return `That quantity is above the available stock. You can sell up to ${context.availableStock}.`;
    if (issues.includes('amount_missing_zero_or_negative') && intent === 'RECORD_SALE') return 'Please provide the positive total sale amount.';
    if (issues.includes('amount_missing_zero_or_negative') && intent === 'RECORD_EXPENSE') return 'Please provide a positive expense amount.';
    if (issues.includes('amount_missing_zero_or_negative') && intent === 'RECORD_COST_UPDATE') return 'Please provide a positive new cost price.';
    if (issues.some((item) => item.includes('amount_missing') || item.startsWith('missing_'))) return 'Please provide the missing positive amount or listing detail.';
    if (issues.includes('floor_above_selling_price')) return `The selling price cannot be below the existing floor price of N${Number(context.existingFloorPrice).toLocaleString('en-NG')}. Please enter another amount.`;
    return 'Please correct the listing details before I save anything.';
  }
}

module.exports = { EasyShopAiService };
