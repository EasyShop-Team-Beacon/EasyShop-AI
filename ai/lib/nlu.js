'use strict';

const OpenAI = require('openai');
const MODEL_CONFIG = require('../config/models');
const { parseDueDate, parseMoney, parseQuantity } = require('./parsers');

const INTENTS = Object.freeze([
  'LIST_PRODUCT', 'RECORD_SALE', 'RECORD_CREDIT_SALE', 'MARK_DEBT_PAID',
  'RECORD_SUPPLIER_PURCHASE', 'RECORD_EXPENSE', 'RECORD_COST_UPDATE', 'DAILY_REPORT',
  'STOCK_QUERY', 'DEBT_QUERY', 'CUSTOMER_QUERY', 'CUSTOMER_HISTORY', 'EDIT_PRODUCT',
  'ADD_STOCK', 'HIDE_PRODUCT', 'SET_FLOOR_PRICE', 'SET_TARGET_MARGIN',
  'SET_DELIVERY_FEE', 'MARK_DISPATCHED', 'PAUSE_REMINDER', 'SEND_FLYER',
  'DASHBOARD_LINK', 'APPROVE_PRICE_CHANGE', 'CONFIRM', 'DENY', 'CANCEL', 'HELP', 'UNKNOWN',
]);
const DAY3_INTENTS = new Set(['LIST_PRODUCT', 'EDIT_PRODUCT', 'ADD_STOCK', 'CONFIRM', 'DENY']);
const TIER1_INTENTS = new Set([
  'LIST_PRODUCT', 'CONFIRM', 'DENY', 'CANCEL', 'EDIT_PRODUCT', 'ADD_STOCK',
  'HIDE_PRODUCT', 'SET_FLOOR_PRICE', 'SET_TARGET_MARGIN', 'RECORD_SALE',
  'RECORD_EXPENSE', 'RECORD_COST_UPDATE', 'DAILY_REPORT', 'STOCK_QUERY',
  'APPROVE_PRICE_CHANGE', 'HELP', 'UNKNOWN',
]);
const INTENT_GUIDE = 'LIST_PRODUCT=create a catalogue item; RECORD_SALE=completed sale; RECORD_CREDIT_SALE=sale to be paid later; MARK_DEBT_PAID=customer repaid debt; RECORD_SUPPLIER_PURCHASE=bought stock from supplier; RECORD_EXPENSE=business expense; RECORD_COST_UPDATE=change cost price; DAILY_REPORT=today business report; STOCK_QUERY=stock remaining; DEBT_QUERY=who owes; CUSTOMER_QUERY=customer details; CUSTOMER_HISTORY=past purchases; EDIT_PRODUCT=edit catalogue field other than cost-only update; ADD_STOCK=increase stock; HIDE_PRODUCT=remove from catalogue view; SET_FLOOR_PRICE=lowest bargaining price; SET_TARGET_MARGIN=profit margin target; SET_DELIVERY_FEE=delivery charge; MARK_DISPATCHED=order sent; PAUSE_REMINDER=hold reminder; SEND_FLYER=send flyer; DASHBOARD_LINK=request dashboard URL; APPROVE_PRICE_CHANGE=approve suggested change; CONFIRM=yes; DENY=no; CANCEL=stop current flow; HELP=capability help; UNKNOWN=unrecoverable action.';

function languageOf(text) {
  return /\b(?:abeg|dey|don|wetin|wan|am|na so|no be so|e correct|e no correct|na lie|join stock|make the)\b/i.test(text)
    ? 'Nigerian Pidgin'
    : 'English';
}

function isAffirmative(value) {
  return /^(?:yes|correct|na so|e correct|go ahead|update am|yes,?\s*update am|e correct,?\s*go ahead)[.! ]*$/i.test(value);
}

function isDenial(value) {
  return /^(?:no|no o|no be so|e no correct|na lie|no,?\s*do not save it|no,?\s*no save am|na lie,?\s*no save am|no be so,?\s*no save am)[.! ]*$/i.test(value);
}

function isCancel(value) {
  return /^(?:cancel|cancel am|leave am|stop)(?:\s+(?:it|this|that|now|please|abeg))?[.! ]*$/i.test(value);
}

function fallbackIntent(text, context = {}) {
  const value = String(text).toLowerCase().trim();
  if (context.pendingPriceSuggestion && (isAffirmative(value) || /\b(?:approve|update)\b.*\bprice\b/i.test(value))) return ['APPROVE_PRICE_CHANGE', 0.97];
  if (context.pendingPriceSuggestion && /^(?:maybe|i no sure)(?:\b|[,.])/i.test(value)) return ['UNKNOWN', 0.45];
  if (/\bno bargain\b/i.test(value)) return ['SET_FLOOR_PRICE', 0.94];
  if (isAffirmative(value)) return ['CONFIRM', 0.96];
  if (/\b(?:hold .+ debt reminder|make .+ reminder rest small)\b/i.test(value)) return ['PAUSE_REMINDER', 0.78];
  if (/\b(?:stop reminding|no more reminders? for|pause .+ reminders?|make i no remind|hold .+ reminders?|make .+ reminder rest)\b/i.test(value)) return ['PAUSE_REMINDER', 0.95];
  if (isDenial(value)) return ['DENY', 0.96];
  if (isCancel(value)) return ['CANCEL', 0.95];
  if (/\b(?:dispatch(?:ed)?|sent out|send out|gone out for delivery|don dispatch|don go for delivery|rider don carry)\b/i.test(value)) return ['MARK_DISPATCHED', 0.95];
  if (/\b(?:hide|remove|comot)\b.*\b(?:catalogue|catalog|shop)\b|\bhide\b\s+.+$/i.test(value)) return ['HIDE_PRODUCT', 0.93];
  if (/\b(?:set|make|change)\b.*\btarget margin\b|\bmargin\b.*\b(?:percent|%)\b/i.test(value)) return ['SET_TARGET_MARGIN', 0.93];
  if (/\b(add|put)\b.*(?:\bmore\b|\bstock\b|\bjoin\b)|\breceiv(?:e|ed)\b.*\bmore\b/i.test(value)) return ['ADD_STOCK', /\bthat one\b/i.test(value) ? 0.78 : 0.92];
  if (/\b(?:lowest|last price|floor price)\b/i.test(value)) return ['SET_FLOOR_PRICE', 0.92];
  if (/\bupdate\b.*\bcost price\b/i.test(value)) return ['RECORD_COST_UPDATE', 0.95];
  if (/\brename\b.+\bto\b|\b(change|rename|update|make)\b.*\b(?:price|name|description|category|quantity|stock)\b|\bupdate am\b/i.test(value)) return ['EDIT_PRODUCT', /\bthat .+update am\b/i.test(value) ? 0.78 : 0.91];
  if (/\b(?:list|put)\b.*\b(?:shop|product|selling|sell|cost|stock)\b|\bi wan list\b|^[^,]+,.*\bselling\b.*\bcost\b|^[^,]+,\s*selling\s+for\s+.+\bcost\b.+\bi have\b/i.test(value)) return ['LIST_PRODUCT', 0.93];
  if (/\b(?:how market be|market report|wetin dey happen today|show me today'?s numbers|today'?s report|give me today report|how did business go today)\b/i.test(value)) return ['DAILY_REPORT', 0.94];
  if (/\b(?:who (?:is|be) my best customer|find customer|customer details)\b/i.test(value)) return ['CUSTOMER_QUERY', 0.91];
  if (/\b(?:who (?:is|be|are) my best customers?|my top customers?|who buy pass|best buyers?|top \d+ customers?)\b/i.test(value)) return ['CUSTOMER_QUERY', 0.95];
  if (/\b(?:what did|what has|wetin)\b.*\b(?:buy|bought)|\b(?:purchase|buying) history\b|\bdon buy wetin\b|\bwetin\b.*\bdon buy before\b/i.test(value)) return ['CUSTOMER_HISTORY', 0.94];
  if (/\b(?:bought|buy|restock)\b.*\bfrom\b.*\b(?:at|each)\b/i.test(value)) return ['RECORD_SUPPLIER_PURCHASE', 0.96];
  if (/\b(?:don pay|has paid|paid me|pay me|has settled|don settle|don clear|mark .+ debt paid)\b/i.test(value)) return ['MARK_DEBT_PAID', 0.94];
  if (/\b(?:who still (?:dey )?owes? me|who owes? me|show (?:my )?debts?|debt list)\b/i.test(value)) return ['DEBT_QUERY', 0.95];
  if (/\b(?:owes?|owe me|credit sale|pays? (?:end of month|next week|tomorrow|on friday))\b/i.test(value)) return ['RECORD_CREDIT_SALE', 0.95];
  if (/\bdelivery(?:\s+fee)?\b.*\b(?:is|be|to|na|should be)\b.*(?:\d|₦|\bnaira\b|\bthousand\b|\bhundred\b)|\bset\b.*\bdelivery\s+fee\b/i.test(value)) return ['SET_DELIVERY_FEE', 0.95];
  if (/\b(?:send|share)\b.*\bflyer\b/i.test(value)) return ['SEND_FLYER', 0.94];
  if (/^(?:my\s+)?dashboard(?:\s+link)?[.!?]*$|\b(?:send|show|give)\b.*\bdashboard(?:\s+link)?\b|\bdashboard link\b/i.test(value)) return ['DASHBOARD_LINK', 0.95];
  if (/\bapprove\b.*\b(?:suggested|new) price\b/i.test(value)) return ['APPROVE_PRICE_CHANGE', 0.96];
  if (/\b(?:i (?:just )?(?:don )?sell|sold)\b/i.test(value)) return ['RECORD_SALE', 0.94];
  if (/\b(?:i (?:don )?spend|i pay|spent|paid)\b/i.test(value)) return ['RECORD_EXPENSE', 0.94];
  if (/\b(?:bought|buy) (?:these |this )?.+ again at\b|\brestock\b.+\bat\b|\bcost of\b.+\b(?:increase|change) to\b/i.test(value)) return ['RECORD_COST_UPDATE', 0.95];
  if (/\bthis stock matter nko\b/i.test(value)) return ['STOCK_QUERY', 0.78];
  if (/\b(?:wetin remain|how many .+ (?:remain|do i have left)|do i still (?:have|get)|check (?:.+ )?stock)\b/i.test(value)) return ['STOCK_QUERY', 0.92];
  if (/\bhelp\b|wetin i fit do/i.test(value)) return ['HELP', 0.9];
  return ['UNKNOWN', 0.45];
}

function cleanName(value) {
  return value?.trim().replace(/^(?:the|this)\s+/i, '').replace(/[,:.]$/, '') || null;
}

function extractSale(value) {
  const bare = value.match(/(?:i\s+(?:just\s+)?(?:don\s+)?sell|sold)\s+(\w+|\d+)\s+for\s+(.+?)[.!]?$/i);
  if (bare && parseQuantity(bare[1]) != null) {
    const rawMoney = bare[2].trim();
    const bareDigits = Number(rawMoney);
    const useListing = Number.isFinite(bareDigits) && bareDigits > 0 && bareDigits < 100;
    return {
      quantity: parseQuantity(bare[1]),
      total_amount: parseMoney(rawMoney, { listingContext: useListing }),
    };
  }
  const match = value.match(/(?:i\s+(?:just\s+)?(?:don\s+)?sell|sold)\s+(?:(\w+|\d+)\s+)?(.*?)(?:\s+(?:for|at)\s+(.+?))?(?:\s+(?:to|give)\s+([\p{L}'-]+))?[.!]?$/iu);
  if (!match) return {};
  const parsedQty = match[1] ? parseQuantity(match[1]) : null;
  const quantity = parsedQty ?? 1;
  let productPart = (parsedQty != null ? match[2] : `${match[1] || ''} ${match[2] || ''}`).trim();
  let moneyPart = match[3] ?? '';
  let customer = match[4] ?? null;
  const toCustomer = productPart.match(/^(.+?)\s+to\s+([\p{L}'-]+)$/u);
  if (toCustomer) { productPart = toCustomer[1]; customer = toCustomer[2]; }
  productPart = productPart.replace(/\s+but\s+i\s+no\s+remember.*$/i, '');
  const embedded = productPart.match(/^(.+?)\s+(?:for|at)\s+(.+)$/i);
  if (embedded) { productPart = embedded[1]; moneyPart = embedded[2]; }
  const each = /\beach\b/i.test(moneyPart);
  const bareDigits = Number(String(moneyPart).trim());
  const useListing = Number.isFinite(bareDigits) && bareDigits > 0 && bareDigits < 100;
  const amount = parseMoney(moneyPart, { listingContext: useListing });
  const total = amount == null ? null : each ? amount * quantity : amount;
  return Object.fromEntries(
    Object.entries({
      product_name: cleanName(productPart),
      quantity,
      total_amount: total,
      customer: cleanName(customer),
    }).filter(([, item]) => item !== null)
  );
}

function extractExpense(value) {
  const match = value.match(/(?:i\s+(?:don\s+)?spend|i\s+pay|spent|paid)\s+(.+?)(?:\s+(?:on|for)\s+(.+?))?(?:\s+today)?[.!]?$/i);
  if (!match) return {};
  const negative = /\bminus\b|^-/.test(match[1]);
  const amount = negative ? null : parseMoney(match[1], { listingContext: false });
  return Object.fromEntries(
    Object.entries({
      amount,
      item: cleanName(match[2]?.replace(/\s+(?:today|this morning)$/i, '')),
    }).filter(([, item]) => item !== null)
  );
}

function extractCostUpdate(value) {
  const match = value.match(/(?:bought|buy)\s+(?:these\s+|this\s+)?(.+?)\s+again\s+at\s+(.+?)[.!]?$/i)
    ?? value.match(/restock(?:ed)?\s+(?:(\w+|\d+)\s+)?(?:the\s+)?(.+?)\s+at\s+(.+?)(?:\s+each)?[.!]?$/i)
    ?? value.match(/cost of\s+(.+?)\s+(?:don\s+)?(?:increase|change)\s+to\s+(.+?)[.!]?$/i)
    ?? value.match(/(?:abeg\s+)?update\s+(?:the\s+)?cost price of\s+(.+?)\s+to\s+(.+?)[.!]?$/i);
  if (!match) return {};
  const restockForm = match.length === 4;
  const quantity = restockForm && match[1] ? parseQuantity(match[1]) : null;
  const product = restockForm ? match[2] : match[1];
  const priceText = restockForm ? match[3] : match[2];
  return Object.fromEntries(
    Object.entries({
      product_name: cleanName(product),
      new_cost_price: parseMoney(priceText, { listingContext: true }),
      quantity,
    }).filter(([, item]) => item !== null)
  );
}

function extractStockQuery(value) {
  const product = value.match(/how many\s+(.+?)\s+remain/i)?.[1]
    ?? value.match(/how many\s+(.+?)\s+do i have left/i)?.[1]
    ?? value.match(/do i still (?:have|get)\s+(.+?)[?!.]?$/i)?.[1]
    ?? value.match(/(?:check|show)\s+(.+?)\s+stock/i)?.[1]
    ?? value.match(/wetin remain for\s+(.+?)\s+stock/i)?.[1];
  return product ? { product_name: cleanName(product) } : {};
}

function extractCreditSale(value, context = {}) {
  const give = value.match(/^\s*give\s+([\p{L}'-]+)\s+(?:one|a|an|\d+)\s+(.+?)\s+on credit(?:\s+for\s+(.+?))?[,;]\s*(?:he|she|e)\s+(?:will|go)\s+pay\s+(.+?)[.!]?$/iu);
  if (give) {
    return Object.fromEntries(
      Object.entries({
        customer_name: cleanName(give[1]),
        amount: parseMoney(give[3] ?? '', { listingContext: false }),
        due_date: parseDueDate(`pay ${give[4]}`, context.now ? new Date(context.now) : new Date()),
        product: cleanName(give[2]),
      }).filter(([, item]) => item != null)
    );
  }
  const match = value.match(/^\s*([\p{L}'-]+)\s+(?:owes?|owe me)\s+(.+?)(?=\s+(?:for\s+|pays?\s+|due\s+)|[,.]|$)/iu);
  const customer = match?.[1];
  const amount = parseMoney(match?.[2] ?? '', { listingContext: false });
  const product = value.match(/\bfor\s+(?:the\s+)?(.+?)(?=\s*,?\s*(?:pays?|due)\b|[,.]|$)/i)?.[1];
  const phone = value.match(/(?:phone|number)\s*(?:is|na|:)?\s*(\+?\d[\d\s-]{8,})/i)?.[1]?.replace(/[\s-]/g, '');
  return Object.fromEntries(
    Object.entries({
      customer_name: cleanName(customer),
      amount,
      due_date: parseDueDate(value, context.now ? new Date(context.now) : new Date()),
      product: cleanName(product),
      phone,
    }).filter(([, item]) => item != null)
  );
}

function extractCustomerName(value, intent) {
  const patterns = intent === 'MARK_DEBT_PAID'
    ? [/^\s*([\p{L}'-]+)\s+(?:don pay|has paid|paid me|pay me(?: finish)?|has settled|don settle|don clear)\b/iu, /mark\s+([\p{L}'-]+)\s+debt paid/iu]
    : intent === 'PAUSE_REMINDER'
      ? [/(?:stop reminding|no more reminders? for|make i no remind|hold)\s+([\p{L}'-]+)/iu, /pause\s+(?:the\s+reminder\s+for\s+)?([\p{L}-]+)(?:'s)?(?:\s+reminder)?/iu, /make\s+([\p{L}'-]+)\s+reminder rest/iu]
      : [/(?:what did|what has|wetin)\s+([\p{L}'-]+)\s+(?:buy|bought|don buy)/iu, /^\s*([\p{L}'-]+)\s+(?:purchase history|don buy wetin)/iu, /show me\s+([\p{L}'-]+)\s+(?:purchase|buying) history/iu];
  for (const pattern of patterns) {
    const name = value.match(pattern)?.[1];
    if (name) return { customer_name: cleanName(name) };
  }
  return {};
}

function extractSupplierPurchase(value) {
  const moneyToken = '((?:₦|n)?\\s*\\d[\\d,]*(?:\\.\\d+)?\\s*k?)';
  const match = value.match(new RegExp(`(?:bought|buy|restock(?:ed)?)\\s+(\\w+|\\d+)\\s+(.+?)\\s+from\\s+(.+?)\\s+(?:at|for)\\s+${moneyToken}(?:\\s+each)?(?:[,.;]|\\s+i\\s+(?:still\\s+)?owe\\b|$)`, 'i'));
  const withoutQuantity = value.match(new RegExp(`(?:bought|buy|restock(?:ed)?)\\s+(.+?)\\s+from\\s+(.+?)\\s+(?:at|for)\\s+${moneyToken}(?:\\s+each)?(?:[,.;]|$)`, 'i'));
  if (!match && !withoutQuantity) return {};
  const owed = value.match(/\bi\s+(?:still\s+)?owe\s+(.+?)[.!]?$/i)?.[1];
  return Object.fromEntries(
    Object.entries({
      supplier: cleanName(match?.[3] ?? withoutQuantity?.[2]),
      product: cleanName(match?.[2] ?? withoutQuantity?.[1]),
      quantity: match ? parseQuantity(match[1]) : null,
      cost_per_unit: parseMoney(match?.[4] ?? withoutQuantity?.[3] ?? '', { listingContext: false }),
      amount_owed: owed ? parseMoney(owed, { listingContext: false }) : null,
    }).filter(([, item]) => item != null)
  );
}

function extractEntities(text, intent, context = {}) {
  const value = String(text);
  if (intent === 'MARK_DISPATCHED') {
    const orderId = value.match(/(?:order\s*)?#?([a-z]{2,5}-\d+|\d{2,})\b/i)?.[1];
    return orderId ? { order_id: orderId.toUpperCase() } : {};
  }
  if (intent === 'APPROVE_PRICE_CHANGE') {
    const product = value.match(/(?:approve|update)\s+(?:the\s+)?(?:suggested|new)?\s*price(?:\s+change)?\s+for\s+(?:the\s+)?(.+?)[.!]?$/i)?.[1];
    return Object.fromEntries(Object.entries({ confirmation: true, product_name: cleanName(product) }).filter(([, item]) => item !== null));
  }
  if (intent === 'CONFIRM') return { confirmation: true };
  if (intent === 'DENY') return { confirmation: false };
  if (intent === 'RECORD_SALE') return extractSale(value);
  if (intent === 'RECORD_EXPENSE') return extractExpense(value);
  if (intent === 'RECORD_COST_UPDATE') return extractCostUpdate(value);
  if (intent === 'STOCK_QUERY') return extractStockQuery(value);
  if (intent === 'DAILY_REPORT') return {};
  if (intent === 'DEBT_QUERY' || intent === 'DASHBOARD_LINK') return {};
  if (intent === 'SET_DELIVERY_FEE') {
    const byLocation = value.match(/delivery(?:\s+fee)?\s+for\s+(.+?)\s+(?:should be|make e be|is|na|to)\s+(.+?)[.!]?$/i);
    if (byLocation) {
      return {
        location: cleanName(byLocation[1]),
        delivery_fee_ngn: parseMoney(byLocation[2], { listingContext: false }),
      };
    }
    const direct = value.match(/delivery(?:\s+fee)?\s+(?:should be|make e be|is|na|to)\s+(.+?)[.!]?$/i);
    if (direct) {
      return { delivery_fee_ngn: parseMoney(direct[1], { listingContext: false }) };
    }
    return {};
  }
  if (intent === 'SEND_FLYER') {
    const toAudience = value.match(/send\s+(?:the\s+)?(.+?)\s+flyer\s+(?:to|give)\s+my\s+(.+?)[.!]?$/i);
    if (toAudience) {
      return {
        flyer_name: cleanName(toAudience[1]).replace(/-/g, ' '),
        audience: cleanName(toAudience[2]),
      };
    }
    const forProduct = value.match(/send\s+(?:me\s+)?(?:the\s+)?flyer\s+for\s+(?:the\s+)?(.+?)[.!?]*$/i);
    if (forProduct) {
      return { product_name: cleanName(forProduct[1]), flyer_name: cleanName(forProduct[1]) };
    }
    return {};
  }
  if (intent === 'RECORD_CREDIT_SALE') return extractCreditSale(value, context);
  if (intent === 'MARK_DEBT_PAID' || intent === 'CUSTOMER_HISTORY' || intent === 'PAUSE_REMINDER') {
    return extractCustomerName(value, intent);
  }
  if (intent === 'RECORD_SUPPLIER_PURCHASE') return extractSupplierPurchase(value);
  if (intent === 'CUSTOMER_QUERY') return {};
  if (intent === 'HIDE_PRODUCT') {
    const product = value.match(/(?:hide|remove|comot)\s+(?:the\s+)?(.+?)(?=\s+from\s+(?:my\s+)?(?:catalogue|catalog|shop)|[.!]?$)/i)?.[1];
    return product ? { product_name: cleanName(product) } : {};
  }
  if (intent === 'SET_TARGET_MARGIN') {
    const margin = value.match(/(?:target\s+margin(?:\s+to)?|margin\s+(?:be|to|na))\s+(\d+(?:\.\d+)?)\s*(?:percent|%)?/i)?.[1];
    return margin == null ? {} : { target_margin_percent: Number(margin) };
  }
  if (intent === 'SET_FLOOR_PRICE') {
    const noBargain = value.match(/no bargain\s+(?:for\s+)?(?:the\s+)?(.+?)[.]?$/i);
    const floor = value.match(/(?:lowest|last|floor)(?:\s+price)?\s+(?:for|of)\s+(?:the\s+)?(.+?)\s+(?:na|is|to)\s+(.+?)(?:[,.;]|\s+(?:only one counter|two counters only)|$)/i)
      ?? value.match(/for\s+(?:the\s+)?(.+?),?\s+my last price\s+(?:na|is)\s+(.+?)(?:[,.;]|\s+(?:only one counter|two counters only)|$)/i)
      ?? value.match(/my last price\s+for\s+(?:the\s+)?(.+?)\s+(?:na|is)\s+(.+?)(?:[,.;]|\s+(?:only one counter|two counters only|three counters)|$)/i)
      ?? value.match(/set\s+my\s+lowest\s+for\s+(?:the\s+)?(.+?)\s+to\s+(.+?)(?:[,.;]|\s+(?:only one counter|two counters only)|$)/i);
    const maxMatch = value.match(/\b(?:only\s+)?(one|two|three|\d+)\s+counters?\b|\b(two)\s+counters?\s+only\b/i);
    const maxCounterOffers = maxMatch ? parseQuantity(maxMatch[1] ?? maxMatch[2]) : 2;
    if (noBargain) {
      return {
        product_name: cleanName(noBargain[1]),
        floor_price_ngn: null,
        negotiation_enabled: false,
        max_counter_offers: maxCounterOffers,
      };
    }
    return Object.fromEntries(
      Object.entries({
        product_name: cleanName(floor?.[1]),
        floor_price_ngn: parseMoney(floor?.[2] ?? '', { listingContext: true }),
        negotiation_enabled: true,
        max_counter_offers: maxCounterOffers,
      }).filter(([, item]) => item !== undefined)
    );
  }
  if (intent === 'ADD_STOCK') {
    const quantityMatch = value.match(/(?:add|put|received?)\s+([\w-]+|\d+)\s+(?:more\s+)?(?:packs?\s+of\s+)?(.+?)(?:\s+(?:to|join)\s+(?:my\s+)?stock|[.;]|$)/i);
    const product = quantityMatch
      ? cleanName(quantityMatch[2]?.replace(/^of\s+/i, ''))
      : cleanName(value.match(/of\s+(.+?)(?:;|,|$)/i)?.[1]);
    const quantity = parseQuantity(quantityMatch?.[1] ?? value);
    return Object.fromEntries(Object.entries({ product_name: product, quantity }).filter(([, item]) => item !== null));
  }
  if (intent === 'EDIT_PRODUCT') {
    const rename = value.match(/rename\s+(.+?)\s+to\s+(.+?)[.]?$/i);
    if (rename) return { product_name: cleanName(rename[1]), field: 'name', new_value: cleanName(rename[2]) };
    const priceOf = value.match(/(?:change|update|set)\s+(?:the\s+)?(?:(selling|cost)\s+)?price\s+of\s+(.+?)\s+to\s+(.+?)[.]?$/i);
    if (priceOf) {
      return {
        product_name: cleanName(priceOf[2]),
        field: priceOf[1]?.toLowerCase() === 'cost' ? 'cost_price' : 'selling_price',
        new_value: parseMoney(priceOf[3]),
      };
    }
    const productField = value.match(/(?:change|make|update|set)\s+(?:the\s+)?(.+?)\s+(selling\s+price|cost\s+price|price|quantity|name|description|category)\s*(?:to|be|na)?\s*(.+?)[.]?$/i)
      ?? value.match(/(.+?),?\s*update am to\s+(.+?)[.]?$/i);
    if (productField) {
      const rawField = productField[2] && productField[3] ? productField[2].toLowerCase().replace(/\s+/g, '_') : 'selling_price';
      const rawValue = productField[3] ?? productField[2];
      const field = rawField === 'price' ? 'selling_price' : rawField;
      const newValue = ['selling_price', 'cost_price'].includes(field)
        ? parseMoney(rawValue)
        : field === 'quantity'
          ? parseQuantity(rawValue)
          : cleanName(rawValue);
      return { product_name: cleanName(productField[1]), field, new_value: newValue };
    }
    return {};
  }
  if (intent === 'LIST_PRODUCT') {
    const normalizedValue = value.replace(/(?<=\d),(?=\d{3}\b)/g, '');
    const start = normalizedValue.match(/(?:i wan list|list|put)\s+(?:this\s+|the\s+)?(.+?)(?=[:,]|\s+\d+\s+(?:pairs?|pieces?|packs?)|\s+ten\s+(?:pairs?|pieces?|packs?)|\s+selling|\s+sell am|$)/i)
      ?? normalizedValue.match(/^(.+?),\s*(?:\d+|[a-z-]+)\s+(?:pairs?|pieces?|packs?|units?)\s*,/i)
      ?? normalizedValue.match(/^(.+?)(?=,\s*(?:selling|sell|cost))/i);
    const selling = normalizedValue.match(/([^,;:]+?)\s+selling\s+price/i)
      ?? normalizedValue.match(/(?:selling(?:\s+price)?|sell am|sell)\s*(?:for|is|na)?\s*([^,.;]+)/i)
      ?? normalizedValue.match(/,\s*((?:₦|n)?\s*\d+(?:\.\d+)?\s*k?)\s+each/i);
    const cost = normalizedValue.match(/cost(?:\s+price)?\s*(?:is|na)?\s*([^,.;]+)/i)
      ?? normalizedValue.match(/,\s*([^,;]+?)\s+cost\b/i);
    const quantityText =
      normalizedValue.match(/(?:[:,]\s*|\bhave\s+|\bget\s+|\bstock(?:\s+is|\s+na)?\s+)(\d+|[a-z-]+)\s+(pairs?|pieces?|packs?|units?|pcs)\b/i)
      ?? normalizedValue.match(/(?:\bhave\s+|\bget\s+|\bstock(?:\s+is|\s+na)?\s+)(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|hundred)\b/i);
    const category = normalizedValue.match(/\bcategory\s*(?:is|na|:)?\s*([^,.;]+)/i);
    const description = normalizedValue.match(/\bdescription\s*(?:is|na|:)?\s*([^,.;]+)/i);
    const result = {
      product_name: cleanName(start?.[1]?.replace(/\s+in my shop$/i, '')),
      selling_price_ngn: parseMoney(selling?.[1] ?? '', { listingContext: true }),
      cost_price_ngn: parseMoney(cost?.[1] ?? '', { listingContext: true }),
      quantity: parseQuantity(quantityText?.[1] ?? ''),
      category: cleanName(category?.[1]),
      description: cleanName(description?.[1]),
    };
    return Object.fromEntries(Object.entries(result).filter(([, item]) => item !== null));
  }
  return {};
}

function validateDay3(intent, entities, context = {}) {
  const issues = [];
  if (intent === 'LIST_PRODUCT') {
    for (const field of ['product_name', 'selling_price_ngn', 'cost_price_ngn', 'quantity']) {
      if (!entities[field]) issues.push(`missing_${field}`);
    }
    if ((entities.selling_price_ngn ?? 0) <= 0 || (entities.cost_price_ngn ?? 0) <= 0) issues.push('amount_missing_zero_or_negative');
    if ((entities.quantity ?? 0) <= 0) issues.push('quantity_missing_zero_or_negative');
    if (entities.cost_price_ngn > entities.selling_price_ngn) issues.push('cost_above_selling_price_warning');
    if (!context.photoProvided) issues.push('photo_missing_warning');
  }
  if (['EDIT_PRODUCT', 'ADD_STOCK', 'HIDE_PRODUCT', 'SET_FLOOR_PRICE'].includes(intent) && context.productMatches > 1) issues.push('product_ambiguous');
  if (['EDIT_PRODUCT', 'ADD_STOCK', 'HIDE_PRODUCT', 'SET_FLOOR_PRICE'].includes(intent) && context.productMatches === 0) issues.push('product_not_found');
  if (intent === 'EDIT_PRODUCT') {
    for (const field of ['product_name', 'field', 'new_value']) {
      if (entities[field] == null || entities[field] === '') issues.push(`missing_${field}`);
    }
    if (['selling_price', 'cost_price', 'quantity'].includes(entities.field) && Number(entities.new_value) <= 0) issues.push('amount_missing_zero_or_negative');
    if (entities.field === 'selling_price' && context.existingFloorPrice != null && Number(entities.new_value) < Number(context.existingFloorPrice)) issues.push('floor_above_selling_price');
  }
  if (intent === 'ADD_STOCK') {
    if (!entities.product_name) issues.push('missing_product_name');
    if (Number(entities.quantity) <= 0 || entities.quantity == null) issues.push('quantity_missing_zero_or_negative');
  }
  if (intent === 'ADD_STOCK' && context.availableStock != null && entities.quantity > context.availableStock) {
    issues.push('quantity_exceeds_available_stock');
  }
  if (intent === 'HIDE_PRODUCT' && !entities.product_name) issues.push('missing_product_name');
  if (intent === 'SET_TARGET_MARGIN' && (!Number.isFinite(Number(entities.target_margin_percent)) || Number(entities.target_margin_percent) <= 0 || Number(entities.target_margin_percent) >= 100)) issues.push('target_margin_out_of_range');
  if (intent === 'SET_FLOOR_PRICE') {
    if (!entities.product_name) issues.push('missing_product_name');
    if (entities.negotiation_enabled !== false && (!Number.isFinite(Number(entities.floor_price_ngn)) || Number(entities.floor_price_ngn) <= 0)) issues.push('floor_missing_zero_or_negative');
    if (![1, 2].includes(Number(entities.max_counter_offers))) issues.push('max_counter_offers_out_of_range');
    if (entities.negotiation_enabled !== false && context.sellingPrice != null && Number(entities.floor_price_ngn) > Number(context.sellingPrice)) issues.push('floor_above_selling_price');
    if (entities.negotiation_enabled !== false && context.sellingPrice != null && Number(entities.floor_price_ngn) === Number(context.sellingPrice)) entities.negotiation_enabled = false;
  }
  if (intent === 'RECORD_SALE') {
    if (!entities.product_name) issues.push('missing_product_name');
    if (!Number.isFinite(Number(entities.quantity)) || Number(entities.quantity) <= 0) issues.push('quantity_missing_zero_or_negative');
    if (!Number.isFinite(Number(entities.total_amount)) || Number(entities.total_amount) <= 0) issues.push('amount_missing_zero_or_negative');
    if (context.availableStock != null && Number(entities.quantity) > Number(context.availableStock)) issues.push('quantity_exceeds_available_stock');
  }
  if (intent === 'RECORD_EXPENSE' && (!Number.isFinite(Number(entities.amount)) || Number(entities.amount) <= 0)) issues.push('amount_missing_zero_or_negative');
  if (intent === 'RECORD_COST_UPDATE') {
    if (!entities.product_name) issues.push('missing_product_name');
    if (!Number.isFinite(Number(entities.new_cost_price)) || Number(entities.new_cost_price) <= 0) issues.push('amount_missing_zero_or_negative');
    if (context.productMatches > 1) issues.push('product_ambiguous');
    if (context.productMatches === 0) issues.push('product_not_found');
  }
  if (intent === 'MARK_DISPATCHED' && !entities.order_id) issues.push('missing_order_id');
  if (intent === 'RECORD_CREDIT_SALE') {
    if (!entities.customer_name) issues.push('missing_customer_name');
    if (!Number.isFinite(Number(entities.amount)) || Number(entities.amount) <= 0) issues.push('amount_missing_zero_or_negative');
    if (!entities.due_date) issues.push('missing_due_date');
    if (context.customerPhoneMissing === true && !entities.phone) issues.push('missing_customer_phone');
    if (context.customerMatches > 1) issues.push('customer_ambiguous');
    if (entities.product && context.productMatches > 1) issues.push('product_ambiguous');
  }
  if (intent === 'MARK_DEBT_PAID') {
    if (!entities.customer_name) issues.push('missing_customer_name');
    if (context.outstandingDebtMatches > 1) issues.push('debt_ambiguous');
  }
  if (intent === 'RECORD_SUPPLIER_PURCHASE') {
    if (!entities.supplier) issues.push('missing_supplier');
    if (!entities.product) issues.push('missing_product');
    if (!Number.isFinite(Number(entities.quantity)) || Number(entities.quantity) <= 0) issues.push('quantity_missing_zero_or_negative');
    if (!Number.isFinite(Number(entities.cost_per_unit)) || Number(entities.cost_per_unit) <= 0) issues.push('cost_per_unit_missing_zero_or_negative');
    if (context.productMatches > 1) issues.push('product_ambiguous');
    if (context.productMatches === 0) issues.push('product_not_found');
  }
  if (intent === 'CUSTOMER_HISTORY' || intent === 'PAUSE_REMINDER') {
    if (!entities.customer_name) issues.push('missing_customer_name');
    if (context.customerMatches > 1) issues.push('customer_ambiguous');
  }
  return { valid: !issues.some((issue) => !issue.endsWith('_warning')), issues };
}

function confidenceAction(confidence) {
  if (confidence >= MODEL_CONFIG.CONFIDENCE_HIGH) return 'READ_BACK_AND_CONFIRM';
  if (confidence >= MODEL_CONFIG.CONFIDENCE_MEDIUM) return 'CLARIFY_THEN_CONFIRM';
  return 'REPEAT_REPHRASE_OR_TYPE';
}

function fallbackClassify(text, context = {}) {
  const [intent, confidence] = fallbackIntent(text, context);
  const entities = extractEntities(text, intent, context);
  return {
    intent,
    confidence,
    entities,
    language: languageOf(text),
    source: 'rule-based',
    action: confidenceAction(confidence),
    validation: validateDay3(intent, entities, context),
  };
}

function createClient(apiKey = process.env.GROQ_API_KEY) {
  return new OpenAI({ apiKey, baseURL: MODEL_CONFIG.PROVIDER_BASE_URL, timeout: 30000, maxRetries: 0 });
}

function safeJson(text) {
  return JSON.parse(String(text).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
}

function normalizeProviderResult(parsed, context = {}) {
  if (context.pendingPriceSuggestion && parsed.intent === 'CONFIRM') parsed.intent = 'APPROVE_PRICE_CHANGE';
  if (!context.pendingPriceSuggestion && parsed.intent === 'APPROVE_PRICE_CHANGE') parsed.intent = 'CONFIRM';
  const entities = { ...(parsed.entities ?? {}) };
  if (parsed.intent === 'APPROVE_PRICE_CHANGE') entities.confirmation = true;
  if (parsed.intent === 'CONFIRM') entities.confirmation = true;
  if (parsed.intent === 'DENY') entities.confirmation = false;
  if (parsed.intent === 'EDIT_PRODUCT') {
    if (entities.field === 'selling_price_ngn') entities.field = 'selling_price';
    if (entities.field === 'cost_price_ngn') entities.field = 'cost_price';
    if (entities.new_value == null && entities.selling_price_ngn != null) entities.new_value = entities.selling_price_ngn;
    if (['selling_price', 'cost_price'].includes(entities.field) && typeof entities.new_value === 'string') {
      entities.new_value = parseMoney(entities.new_value);
    }
    delete entities.selling_price_ngn;
  }
  if (parsed.intent === 'SET_FLOOR_PRICE') {
    if (entities.floor_price_ngn === undefined && entities.floor_price !== undefined) entities.floor_price_ngn = entities.floor_price;
    if (typeof entities.floor_price_ngn === 'string') entities.floor_price_ngn = parseMoney(entities.floor_price_ngn, { listingContext: true });
    if (entities.floor_price_ngn === null || /^no bargain$/i.test(String(entities.floor_price ?? ''))) entities.negotiation_enabled = false;
    if (entities.negotiation_enabled === undefined) entities.negotiation_enabled = true;
    entities.max_counter_offers = Number(entities.max_counter_offers ?? 2);
    delete entities.floor_price;
  }
  if (parsed.intent === 'HIDE_PRODUCT' && entities.product != null && entities.product_name == null) {
    entities.product_name = entities.product;
    delete entities.product;
  }
  if (parsed.intent === 'SET_TARGET_MARGIN') {
    if (entities.margin_percent != null && entities.target_margin_percent == null) entities.target_margin_percent = entities.margin_percent;
    entities.target_margin_percent = Number(entities.target_margin_percent);
    delete entities.margin_percent;
  }
  if (parsed.intent === 'RECORD_SALE') {
    if (entities.product != null && entities.product_name == null) entities.product_name = entities.product;
    if (entities.total_amount_ngn != null && entities.total_amount == null) entities.total_amount = entities.total_amount_ngn;
    if (entities.unit_price_ngn != null && entities.total_amount == null && entities.quantity != null) {
      entities.total_amount = Number(entities.unit_price_ngn) * Number(entities.quantity);
    }
    if (entities.customer_name != null && entities.customer == null) entities.customer = entities.customer_name;
    if (typeof entities.total_amount === 'string') entities.total_amount = parseMoney(entities.total_amount, { listingContext: false });
    if (typeof entities.quantity === 'string') entities.quantity = parseQuantity(entities.quantity);
    delete entities.product; delete entities.total_amount_ngn; delete entities.unit_price_ngn; delete entities.customer_name;
  }
  if (parsed.intent === 'RECORD_EXPENSE') {
    if (entities.amount_ngn != null && entities.amount == null) entities.amount = entities.amount_ngn;
    if (entities.expense_type != null && entities.item == null) entities.item = entities.expense_type;
    if (typeof entities.amount === 'string') entities.amount = parseMoney(entities.amount, { listingContext: false });
    delete entities.amount_ngn; delete entities.expense_type;
  }
  if (parsed.intent === 'RECORD_COST_UPDATE') {
    if (entities.product != null && entities.product_name == null) entities.product_name = entities.product;
    if (entities.new_cost_price_ngn != null && entities.new_cost_price == null) entities.new_cost_price = entities.new_cost_price_ngn;
    if (entities.cost_price_ngn != null && entities.new_cost_price == null) entities.new_cost_price = entities.cost_price_ngn;
    if (typeof entities.new_cost_price === 'string') entities.new_cost_price = parseMoney(entities.new_cost_price, { listingContext: true });
    if (typeof entities.quantity === 'string') entities.quantity = parseQuantity(entities.quantity);
    delete entities.product; delete entities.new_cost_price_ngn; delete entities.cost_price_ngn;
  }
  if (parsed.intent === 'MARK_DISPATCHED') {
    if (entities.order != null && entities.order_id == null) entities.order_id = entities.order;
    if (entities.order_id != null) entities.order_id = String(entities.order_id).replace(/^#/, '').toUpperCase();
    delete entities.order;
  }
  if (parsed.intent === 'RECORD_CREDIT_SALE') {
    if (entities.customer != null && entities.customer_name == null) entities.customer_name = entities.customer;
    if (entities.product_name != null && entities.product == null) entities.product = entities.product_name;
    if (typeof entities.amount === 'string') entities.amount = parseMoney(entities.amount, { listingContext: false });
    if (entities.due_date && !/^\d{4}-\d{2}-\d{2}$/.test(String(entities.due_date))) {
      entities.due_date = parseDueDate(entities.due_date, context.now ? new Date(context.now) : new Date());
    }
    delete entities.customer; delete entities.product_name;
  }
  if (parsed.intent === 'RECORD_SUPPLIER_PURCHASE') {
    if (entities.product_name != null && entities.product == null) entities.product = entities.product_name;
    if (typeof entities.quantity === 'string') entities.quantity = parseQuantity(entities.quantity);
    if (typeof entities.cost_per_unit === 'string') entities.cost_per_unit = parseMoney(entities.cost_per_unit, { listingContext: false });
    if (typeof entities.amount_owed === 'string') entities.amount_owed = parseMoney(entities.amount_owed, { listingContext: false });
    delete entities.product_name; delete entities.total_cost;
  }
  if (parsed.intent === 'DAILY_REPORT') return { ...parsed, entities: {} };
  if (parsed.intent === 'UNKNOWN') return { ...parsed, confidence: Math.min(Number(parsed.confidence) || 0, 0.49), entities: {} };
  return { ...parsed, entities };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withProviderBackoff(operation, { attempts = 3 } = {}) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try { return await operation(); } catch (error) {
      lastError = error;
      if (error?.status !== 429 || attempt === attempts) throw error;
      const retryAfter = Number(error?.headers?.get?.('retry-after') ?? error?.headers?.['retry-after']);
      const baseMs = Number.isFinite(retryAfter) ? retryAfter * 1000 : 2 ** (attempt - 1) * 1000;
      await sleep(Math.min(baseMs + Math.floor(Math.random() * 250), 60000));
    }
  }
  throw lastError;
}

async function classifyWithProvider(text, { client = null, context = {}, logger = () => {} } = {}) {
  const started = performance.now();
  const trimmed = String(text || '').trim();
  const deterministic = fallbackClassify(trimmed, context);
  const pendingMaybe = context.pendingPriceSuggestion && deterministic.intent === 'UNKNOWN' && /^(?:maybe|i no sure)(?:\b|[,.])/i.test(trimmed);

  const isPureTurnControl =
    (deterministic.intent === 'APPROVE_PRICE_CHANGE' && isAffirmative(trimmed.toLowerCase())) ||
    (deterministic.intent === 'CONFIRM' && isAffirmative(trimmed.toLowerCase())) ||
    (deterministic.intent === 'DENY' && isDenial(trimmed.toLowerCase())) ||
    (deterministic.intent === 'CANCEL' && isCancel(trimmed.toLowerCase()));

  if ((isPureTurnControl && deterministic.confidence >= MODEL_CONFIG.CONFIDENCE_HIGH) || pendingMaybe) {
    const result = { ...deterministic, source: 'rule-based-deterministic' };
    await logger({
      event: 'nlu_extraction',
      model: null,
      source: result.source,
      latency_ms: Math.round(performance.now() - started),
      tokens: 0,
      confidence: result.confidence,
      intent: result.intent,
    });
    return result;
  }

  try {
    const providerClient = client ?? createClient();
    const response = await withProviderBackoff(() => providerClient.chat.completions.create({
      model: MODEL_CONFIG.LLM_MODEL,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Classify EasyShop seller messages. Return strict JSON with intent, confidence 0..1, entities. Allowed intents: ${INTENTS.join(', ')}. Intent guide: ${INTENT_GUIDE} Extract only stated values. Never choose prices, compute totals, margins or report figures, or claim to save. For LIST_PRODUCT use product_name, selling_price_ngn, cost_price_ngn, quantity. For EDIT_PRODUCT use product_name, field, new_value. For ADD_STOCK use product_name, quantity. For HIDE_PRODUCT use product_name. For SET_FLOOR_PRICE use product_name, floor_price_ngn, negotiation_enabled and optional max_counter_offers. For SET_TARGET_MARGIN use target_margin_percent. For SET_DELIVERY_FEE use delivery_fee_ngn. For SEND_FLYER use product_name. For MARK_DISPATCHED use only order_id. For RECORD_SALE use product_name, quantity, total_amount, and optional customer; "at 35k each" means total_amount is quantity times the stated unit price. For RECORD_CREDIT_SALE use customer_name, amount, due_date, and optional product and phone. For MARK_DEBT_PAID use customer_name. For RECORD_SUPPLIER_PURCHASE use supplier, product, quantity, cost_per_unit, optional amount_owed; never return total_cost. CUSTOMER_QUERY has no entities. CUSTOMER_HISTORY and PAUSE_REMINDER use customer_name. For RECORD_EXPENSE use amount and optional item/category. For RECORD_COST_UPDATE use product_name, new_cost_price, and optional quantity. STOCK_QUERY has optional product_name. DAILY_REPORT has no entities. APPROVE_PRICE_CHANGE is allowed only when pending_price_suggestion is true; otherwise an affirmative reply is CONFIRM. Context: pending_price_suggestion=${Boolean(context.pendingPriceSuggestion)}. CONFIRM/DENY use boolean confirmation. UNKNOWN must always use an empty entities object.`,
        },
        { role: 'user', content: trimmed },
      ],
    }));
    const parsed = normalizeProviderResult(safeJson(response.choices[0]?.message?.content), context);
    if (!INTENTS.includes(parsed.intent) || !Number.isFinite(parsed.confidence)) throw new Error('Invalid NLU response');
    const latencyMs = Math.round(performance.now() - started);
    const result = {
      intent: parsed.intent,
      confidence: parsed.confidence,
      entities: parsed.entities ?? {},
      language: languageOf(trimmed),
      source: 'provider',
      action: confidenceAction(parsed.confidence),
      validation: validateDay3(parsed.intent, parsed.entities ?? {}, context),
      usage: response.usage ?? null,
      latency_ms: latencyMs,
    };
    await logger({
      event: 'nlu_extraction',
      model: MODEL_CONFIG.LLM_MODEL,
      source: result.source,
      latency_ms: latencyMs,
      tokens: response.usage?.total_tokens ?? null,
      confidence: result.confidence,
      intent: result.intent,
    });
    return result;
  } catch (error) {
    if (!MODEL_CONFIG.FALLBACK_ENABLED) throw error;
    const result = {
      ...fallbackClassify(trimmed, context),
      source: 'rule-based-fallback',
      provider_error_status: error?.status ?? null,
    };
    await logger({
      event: 'nlu_fallback',
      model: MODEL_CONFIG.LLM_MODEL,
      source: result.source,
      status: error?.status ?? null,
      error_name: error?.name ?? 'Error',
      intent: result.intent,
      confidence: result.confidence,
    });
    return result;
  }
}

module.exports = {
  DAY3_INTENTS,
  TIER1_INTENTS,
  INTENTS,
  classifyWithProvider,
  confidenceAction,
  extractEntities,
  fallbackClassify,
  fallbackIntent,
  languageOf,
  validateDay3,
  withProviderBackoff,
};