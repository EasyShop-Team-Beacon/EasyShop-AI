// /ai/bargain-engine.js

/**
 * Deterministic Bargain Bot Engine (PRD 17.8)
 * The AI ONLY interprets. This code computes the price.
 */

function ceil500(x) {
  return Math.ceil(x / 500) * 500;
}

/**
 * Applies the PRD 17.8 rule to a buyer offer.
 * @param {number} listedPrice - The seller's listed price (e.g., 35000)
 * @param {number} floorPrice - The seller's floor price (e.g., 32000)
 * @param {number} buyerOffer - The buyer's offer (e.g., 30000)
 * @param {number} countersMade - How many counters have been made so far (starts at 0)
 * @param {number} maxCounters - Maximum allowed counters (default 2)
 * @returns {object} { action: "accept" | "counter" | "escalate", price?: number, reason: string }
 */
function evaluateOffer(listedPrice, floorPrice, buyerOffer, countersMade, maxCounters = 2) {
  // Rule 1: If buyer_offer >= floor, accept at min(buyer_offer, listed)
  if (buyerOffer >= floorPrice) {
    return {
      action: "accept",
      price: Math.min(buyerOffer, listedPrice),
      reason: `Buyer offered N${buyerOffer} which is >= floor N${floorPrice}. Accepting at N${Math.min(buyerOffer, listedPrice)}.`
    };
  }

  // Rule 2: If counters made < max, compute the counter
  if (countersMade < maxCounters) {
    let counterPrice;
    if (countersMade === 0) {
      // First counter: min(listed, ceil500(floor * 1.015))
      counterPrice = Math.min(listedPrice, ceil500(floorPrice * 1.015));
    } else {
      // Second counter (final): floor
      counterPrice = floorPrice;
    }

    // Safety: Counter must be >= floor and > buyer's last offer
    if (counterPrice < floorPrice) counterPrice = floorPrice;
    if (counterPrice <= buyerOffer) counterPrice = buyerOffer + 500; // Ensure progress

    return {
      action: "counter",
      price: counterPrice,
      reason: `Buyer offered N${buyerOffer} (below floor N${floorPrice}). Countering at N${counterPrice}.`
    };
  }

  // Rule 3: Max counters exceeded, escalate
  return {
    action: "escalate",
    reason: `Buyer still below floor after ${countersMade} counters. Escalating to seller.`
  };
}

module.exports = { evaluateOffer };