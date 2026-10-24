'use strict';

const { MessageDedupe } = require('./dedupe');
const { ListFlow } = require('./list-flow');
const { KnowFlow } = require('./know-flow');
const { FulfilmentFlow } = require('./fulfilment-flow');
const { Tier2Flow } = require('./tier2-flow');
const { interpretDisputeReport } = require('./dispute-interpreter');
const { renderMessage } = require('./messages');
const { classifyWithProvider } = require('./nlu');
const { transcribeVoiceNote } = require('./transcription');

class EasyShopAiService {
  constructor({ productsApi, knowApi, settingsApi, ordersApi, tier2Api, classify = classifyWithProvider, transcribe = transcribeVoiceNote, answerInterruption = async ({ language }) => renderMessage('M17', {}, language), nluLogger = () => {}, now }) {
    this.classify = classify;
    this.transcribe = transcribe;
    this.nluLogger = nluLogger;
    this.answerInterruption = answerInterruption;
    this.flow = new ListFlow({ productsApi, settingsApi, now });
    this.knowFlow = new KnowFlow({ knowApi, now });
    this.fulfilmentFlow = new FulfilmentFlow({ ordersApi, now });
    this.tier2Flow = new Tier2Flow({ tier2Api, now });
    this.dedupe = new MessageDedupe();
    this.sellerQueues = new Map();
  }

  async handleText({ messageId, sellerId, text, language = null, context = {} }) {
    return this.dedupe.once(messageId, () => this.enqueueSeller(sellerId, () => this.handleTextOnce({ sellerId, text, language, context })));
  }

  enqueueSeller(sellerId, operation) {
    const previous = this.sellerQueues.get(sellerId) ?? Promise.resolve();
    const current = previous.catch(() => {}).then(operation);
    const tracked = current.finally(() => {
      if (this.sellerQueues.get(sellerId) === tracked) this.sellerQueues.delete(sellerId);
    });
    this.sellerQueues.set(sellerId, tracked);
    return tracked;
  }

  async handleTextOnce({ sellerId, text, language = null, context = {} }) {
    const pending = this.flow.getPending(sellerId);
    if (pending?.awaitingCorrection && !/^\s*(?:yes|no|cancel|na so|e correct|no be so|e no correct)\b/i.test(text)) {
      const correction = this.flow.applyCorrection(sellerId, text);
      if (correction) return correction;
    }
    if (!this.flow.hasPending(sellerId) && !this.knowFlow.hasPending(sellerId) && !this.fulfilmentFlow.hasPending(sellerId) && !this.tier2Flow.hasPending(sellerId)) {
      if (/\b(?:something is wrong|something wrong|issue with (?:that |the )?order|problem with (?:that |the )?order)\b/i.test(text)) {
        const responseLanguage = language ?? (/\b(?:dey|wetin|abeg)\b/i.test(text) ? 'Nigerian Pidgin' : 'English');
        return { saved: false, dispute: { type: 'dispute_report', reason: 'unclear' }, message: renderMessage('DISPUTE_CLARIFY', {}, responseLanguage) };
      }
      const dispute = interpretDisputeReport(text);
      if (dispute) {
        const responseLanguage = language ?? (/\b(?:abeg|don|dey|no gree|no come|reach)\b/i.test(text) ? 'Nigerian Pidgin' : 'English');
        const message = dispute.order_id
          ? renderMessage('DISPUTE_RECEIVED', { id: dispute.order_id }, responseLanguage)
          : renderMessage('DISPUTE_ORDER_QUESTION', {}, responseLanguage);
        return { saved: false, dispute, message };
      }
    }
    const nlu = await this.classify(text, { context, logger: this.nluLogger });
    const responseLanguage = language ?? nlu.language ?? 'English';
    let result;
    if (['CONFIRM', 'DENY', 'CANCEL'].includes(nlu.intent) && this.fulfilmentFlow.hasPending(sellerId)) result = await this.fulfilmentFlow.confirm(sellerId, nlu.intent);
    else if (['CONFIRM', 'DENY', 'CANCEL'].includes(nlu.intent) && this.tier2Flow.hasPending(sellerId)) result = await this.tier2Flow.confirm(sellerId, nlu.intent);
    else if (['CONFIRM', 'DENY', 'CANCEL'].includes(nlu.intent) && this.knowFlow.hasPending(sellerId)) result = await this.knowFlow.confirm(sellerId, nlu.intent);
    else if (['CONFIRM', 'DENY', 'CANCEL'].includes(nlu.intent)) result = await this.flow.handle(sellerId, nlu.intent);
    else if (this.flow.hasPending(sellerId) || this.knowFlow.hasPending(sellerId) || this.fulfilmentFlow.hasPending(sellerId) || this.tier2Flow.hasPending(sellerId)) {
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
    } else if (nlu.intent === 'HIDE_PRODUCT') {
      result = { ...this.flow.proposeHide(sellerId, nlu.entities, responseLanguage, context), nlu };
    } else if (nlu.intent === 'SET_TARGET_MARGIN') {
      result = { ...this.flow.proposeTargetMargin(sellerId, nlu.entities, responseLanguage, context), nlu };
    } else if (nlu.intent === 'MARK_DISPATCHED') {
      result = { ...this.fulfilmentFlow.proposeDispatch(sellerId, nlu.entities, responseLanguage), nlu };
    } else if (['RECORD_SALE', 'RECORD_EXPENSE', 'RECORD_COST_UPDATE'].includes(nlu.intent)) {
      result = { ...this.knowFlow.propose(sellerId, nlu.intent, nlu.entities, responseLanguage, context), nlu };
    } else if (['DAILY_REPORT', 'STOCK_QUERY'].includes(nlu.intent)) {
      result = { ...await this.knowFlow.query(nlu.intent, nlu.entities, responseLanguage, context), nlu };
    } else if (['RECORD_CREDIT_SALE', 'MARK_DEBT_PAID', 'RECORD_SUPPLIER_PURCHASE', 'PAUSE_REMINDER'].includes(nlu.intent)) {
      result = { ...this.tier2Flow.propose(sellerId, nlu.intent, nlu.entities, responseLanguage, context), nlu };
    } else if (['CUSTOMER_QUERY', 'CUSTOMER_HISTORY'].includes(nlu.intent)) {
      result = { ...await this.tier2Flow.query(nlu.intent, nlu.entities, responseLanguage, context), nlu };
    } else if (nlu.intent === 'APPROVE_PRICE_CHANGE') {
      result = { ...this.knowFlow.approval(nlu.entities, context), nlu };
    } else if (nlu.intent === 'HELP') {
      result = { saved: false, message: renderMessage('HELP', {}, responseLanguage), nlu };
    } else result = { saved: false, message: renderMessage('M17', {}, responseLanguage), nlu };
    return result;
  }

  async handleVoice(options) {
    return this.dedupe.once(options.messageId, async () => {
      const transcription = await this.transcribe({ ...options, logger: options.logger ?? this.nluLogger });
      if (!transcription.ok) return transcription;
      return this.enqueueSeller(options.sellerId, () => this.handleTextOnce({ ...options, text: transcription.transcript }));
    });
  }

  validationMessage(issues, entities, context = {}, intent = null) {
    if (issues.includes('product_ambiguous')) return 'Which product do you mean? Please choose one.';
    if (issues.includes('product_not_found')) return `I cannot find ${entities.product_name ?? 'that product'}. Say 'list' to add it.`;
    if (issues.includes('floor_missing_zero_or_negative')) return 'Please provide a floor price greater than zero.';
    if (issues.includes('max_counter_offers_out_of_range')) return 'Counter offers must be 1 or 2. Please choose one.';
    if (issues.includes('target_margin_out_of_range')) return 'Please provide a target margin greater than 0% and below 100%.';
    if (issues.includes('missing_order_id')) return 'Which order did you dispatch? Please send the order number.';
    if (issues.includes('customer_ambiguous')) return 'Which customer do you mean? Please choose one.';
    if (issues.includes('debt_ambiguous')) return 'That customer has more than one outstanding debt. Which one was paid?';
    if (issues.includes('missing_due_date')) return 'When should the customer pay?';
    if (issues.includes('missing_customer_phone')) return `What is ${entities.customer_name ?? 'the customer'}'s number?`;
    if (issues.includes('missing_supplier')) return 'Which supplier did you buy from?';
    if (issues.includes('quantity_missing_zero_or_negative') && intent === 'RECORD_SUPPLIER_PURCHASE') return 'Please provide a quantity greater than zero.';
    if (issues.includes('cost_per_unit_missing_zero_or_negative')) return 'Please provide a cost per unit greater than zero.';
    if (issues.includes('amount_missing_zero_or_negative') && intent === 'RECORD_CREDIT_SALE') return 'Please provide the positive amount owed.';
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
