'use strict';

class MessageDedupe {
  constructor() { this.results = new Map(); }
  has(messageId) { return this.results.has(messageId); }
  get(messageId) { return this.results.get(messageId); }
  remember(messageId, result) { this.results.set(messageId, result); return result; }
}

module.exports = { MessageDedupe };
