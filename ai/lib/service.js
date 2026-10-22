'use strict';

const { MessageDedupe } = require('./dedupe');
const { ListFlow } = require('./list-flow');
const { renderMessage } = require('./messages');
const { classifyWithProvider } = require('./nlu');
const { transcribeVoiceNote } = require('./transcription');

class EasyShopAiService {
  constructor({ productsApi, classify = classifyWithProvider, transcribe = transcribeVoiceNote, nluLogger = () => {}, now }) {
    this.classify = classify;
    this.transcribe = transcribe;
    this.nluLogger = nluLogger;
    this.flow = new ListFlow({ productsApi, now });
    this.dedupe = new MessageDedupe();
  }

  async handleText({ messageId, sellerId, text, language = 'English', context = {} }) {
    if (this.dedupe.has(messageId)) return this.dedupe.get(messageId);
    const nlu = await this.classify(text, { context, logger: this.nluLogger });
    let result;
    if (['CONFIRM', 'DENY', 'CANCEL'].includes(nlu.intent)) result = await this.flow.handle(sellerId, nlu.intent);
    else if (nlu.action === 'REPEAT_REPHRASE_OR_TYPE') result = { saved: false, message: renderMessage('M18', {}, language), nlu };
    else if (nlu.action === 'CLARIFY_THEN_CONFIRM') result = { saved: false, message: 'Please clarify the product or missing detail first.', nlu };
    else if (nlu.validation && !nlu.validation.valid) result = { saved: false, message: this.validationMessage(nlu.validation.issues, nlu.entities, context), nlu };
    else if (nlu.intent === 'LIST_PRODUCT') {
      result = { ...this.flow.propose(sellerId, nlu.entities, language, nlu.validation.issues), nlu, warnings: nlu.validation.issues };
    } else result = { saved: false, message: renderMessage('M17', {}, language), nlu };
    return this.dedupe.remember(messageId, result);
  }

  async handleVoice(options) {
    const transcription = await this.transcribe({ ...options, logger: options.logger ?? this.nluLogger });
    if (!transcription.ok) return transcription;
    return this.handleText({ ...options, text: transcription.transcript });
  }

  validationMessage(issues, entities, context = {}) {
    if (issues.includes('product_ambiguous')) return 'Which product do you mean? Please choose one.';
    if (issues.includes('product_not_found')) return `I cannot find ${entities.product_name ?? 'that product'}. Say 'list' to add it.`;
    if (issues.some((item) => item.includes('amount_missing') || item.startsWith('missing_'))) return 'Please provide the missing positive amount or listing detail.';
    if (issues.includes('quantity_exceeds_available_stock')) return `That quantity is above the available stock. You can add up to ${context.availableStock}.`;
    return 'Please correct the listing details before I save anything.';
  }
}

module.exports = { EasyShopAiService };
