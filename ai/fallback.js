// /ai/fallback.js

/**
 * Rule-based fallback for LIST_PRODUCT extraction.
 * Used when the LLM is unavailable or returns invalid JSON.
 */

function extractListProduct(text) {
  // 1. Clean the text
  const cleanText = text.toLowerCase().replace(/,/g, '');

  // 2. Extract Product Name (Basic heuristic: look for keywords)
  let productName = null;
  const productKeywords = ['heels', 'bag', 'shoe', 'shoes', 'dress', 'cloth', 'shirt', 'wig', 'phone'];
  for (const kw of productKeywords) {
    if (cleanText.includes(kw)) {
      productName = kw;
      break;
    }
  }

  // 3. Extract Selling Price (Look for "selling for 45k" or "price 45k")
  let sellingPrice = null;
  const sellingRegex = /(?:selling(?:\s+for)?|price)\s+(?:n|₦)?(\d+)k?/i;
  const sellingMatch = cleanText.match(sellingRegex);
  if (sellingMatch) {
    let val = parseInt(sellingMatch[1], 10);
    if (cleanText.includes(`${sellingMatch[1]}k`)) val *= 1000;
    sellingPrice = val;
  }

  // 4. Extract Cost Price (Look for "cost 30k")
  let costPrice = null;
  const costRegex = /cost\s+(?:n|₦)?(\d+)k?/i;
  const costMatch = cleanText.match(costRegex);
  if (costMatch) {
    let val = parseInt(costMatch[1], 10);
    if (cleanText.includes(`${costMatch[1]}k`)) val *= 1000;
    costPrice = val;
  }

  // 5. Extract Quantity (Look for "10 pairs" or "get 10")
  let quantity = null;
  const qtyRegex = /(?:get|have|stock)?\s*(\d+)\s*(?:pairs|pieces|pcs)?/i;
  // We use a specific lookbehind approach or just look for numbers near "pairs"
  const pairMatch = cleanText.match(/(\d+)\s*(?:pairs|pieces|pcs)/i);
  if (pairMatch) {
    quantity = parseInt(pairMatch[1], 10);
  }

  return {
    product_name: productName,
    selling_price: sellingPrice,
    cost_price: costPrice,
    quantity: quantity,
  };
}

module.exports = { extractListProduct };