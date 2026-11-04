'use strict';

const REASONS = Object.freeze({
  NOT_RECEIVED: 'not_received',
  WRONG_OR_DAMAGED_ITEM: 'wrong_or_damaged_item',
  REFUND_REQUEST: 'refund_request',
  BUYER_REFUSED_CODE: 'buyer_refused_delivery_code',
  BUYER_NO_SHOW: 'buyer_no_show',
});

function extractOrderId(text) {
  const match = String(text).match(/(?:order\s*)?#?([a-z]{2,5}-\d+|\d{2,})\b/i);
  return match ? match[1].toUpperCase() : null;
}

function interpretDisputeReport(text) {
  const value = String(text).trim();
  let reason = null;
  let reporter = null;
  if (/\b(?:not|never|no)\s+(?:receive|received|get|got)|\bitem never reach|\border no reach\b/i.test(value)) {
    reason = REASONS.NOT_RECEIVED; reporter = 'buyer';
  } else if (/\b(?:wrong item|damaged|damage|broken|spoilt|bad item)\b/i.test(value)) {
    reason = REASONS.WRONG_OR_DAMAGED_ITEM; reporter = 'buyer';
  } else if (/\b(?:refund|money back|return my money)\b/i.test(value)) {
    reason = REASONS.REFUND_REQUEST; reporter = 'buyer';
  } else if (/\b(?:buyer|customer)\b.*\b(?:refus(?:e|ed|ing)|no gree)\b.*\b(?:code|delivery code)\b|\bno gree give.*\bcode\b/i.test(value)) {
    reason = REASONS.BUYER_REFUSED_CODE; reporter = 'seller';
  } else if (/\b(?:buyer|customer)\b.*\b(?:no[- ]?show|not show|never show|no come|didn'?t come)\b/i.test(value)) {
    reason = REASONS.BUYER_NO_SHOW; reporter = 'seller';
  }
  if (!reason) return null;
  const orderId = extractOrderId(value);
  return {
    type: 'dispute_report',
    reason,
    reporter,
    ...(orderId ? { order_id: orderId } : {}),
  };
}

module.exports = { REASONS, extractOrderId, interpretDisputeReport };
