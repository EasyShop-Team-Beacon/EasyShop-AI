'use strict';

class MessageDedupe {
  constructor() { this.results = new Map(); this.inflight = new Map(); }
  has(messageId) { return this.results.has(messageId); }
  get(messageId) { return this.results.get(messageId); }
  remember(messageId, result) { this.results.set(messageId, result); return result; }

  async once(messageId, operation) {
    if (this.results.has(messageId)) return this.results.get(messageId);
    if (this.inflight.has(messageId)) return this.inflight.get(messageId);
    const pending = Promise.resolve()
      .then(operation)
      .then((result) => this.remember(messageId, result))
      .finally(() => this.inflight.delete(messageId));
    this.inflight.set(messageId, pending);
    return pending;
  }
}

module.exports = { MessageDedupe };
