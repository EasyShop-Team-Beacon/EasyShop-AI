'use strict';

function formatNaira(value) {
  return Number(value).toLocaleString('en-NG');
}

const COPY = Object.freeze({
  en: Object.freeze({
    M1: 'Welcome to EasyShop! I help you list products, sell and see your profit. Just send a voice note or text. What is your business name?',
    M17: 'I did not understand that. Please tell me what you would like to do.',
    M18: 'I could not hear that clearly. Please send the voice note again or type your message.',
    LONG_VOICE: 'Please keep voice notes under one minute.',
    STALE_CONFIRM: 'There is nothing waiting. What would you like to do?',
    EXPIRED_CONFIRM: 'That request expired. Please send it again.',
    COST_WARNING: 'Warning: cost is more than the selling price. Please check it carefully before you confirm.',
    PHOTO_WARNING: 'Your listing was saved without a photo. Adding a photo can help it sell.',
    CORRECTION_QUESTION: 'Which detail is wrong: name, selling price, cost price or quantity?',
    CANCELLED: 'Cancelled.',
    CONTINUE_PENDING: 'Your earlier request is still waiting. Would you like to continue?',
    FLYER_READY: 'Your flyer is ready: {flyer_url}',
    FLYER_PENDING: 'Your listing is saved. The flyer is delayed and will follow shortly.',
    EDIT_SAVED: 'Done. {name} was updated.',
    STOCK_SAVED: 'Done. Added {qty} to {name} stock.',
    FLOOR_READBACK: 'I heard: set the lowest price for {name} to N{floor}, with up to {max_counter_offers} counter offers. Correct? Reply Yes or No.',
    NO_BARGAIN_READBACK: 'I heard: turn off bargaining for {name}. Correct? Reply Yes or No.',
    FLOOR_SAVED: 'Done. Bargaining settings for {name} were updated.',
    HIDE_READBACK: 'Confirm: hide {name} from your catalogue? Reply Yes or No.',
    HIDE_SAVED: 'Done. {name} is hidden from your catalogue.',
    TARGET_MARGIN_READBACK: 'Confirm: set your target margin to {margin}%? Reply Yes or No.',
    TARGET_MARGIN_SAVED: 'Done. Your target margin is now {margin}%.',
    TARGET_MARGIN_FAILED: 'I could not update your target margin. Please try again.',
    HELP: 'You can list or edit products, manage stock and bargaining, record sales or expenses, and ask for stock or today’s report.',
    SALE_READBACK: 'I heard: sold {quantity} {product_name} for N{total_amount}{customer_text}. Correct? Reply Yes or No.',
    EXPENSE_READBACK: 'I heard: expense of N{amount}{item_text}. Correct? Reply Yes or No.',
    COST_UPDATE_READBACK: 'I heard: update {product_name} cost to N{new_cost_price}{quantity_text}. Correct? Reply Yes or No.',
    RECORD_CONFIRMED: 'Confirmed. I am sending that record to the business system.',
    CREDIT_SALE_READBACK: 'I heard: {customer_name} owes N{amount}, due {due_date}{product_text}{phone_text}. Correct? Reply Yes or No.',
    DEBT_PAID_READBACK: 'Confirm: mark {customer_name} debt as paid? Reply Yes or No.',
    SUPPLIER_PURCHASE_READBACK: 'I heard: bought {quantity} {product} from {supplier} at N{cost_per_unit} each{amount_owed_text}. Correct? Reply Yes or No.',
    PAUSE_REMINDER_READBACK: 'Confirm: pause reminders for {customer_name}? Reply Yes or No.',
    TIER2_NOT_FOUND: 'I cannot find that record. Please check the name and try again.',
    NO_ACTIVE_DEBT: 'I cannot find an active debt for that customer.',
    MULTIPLE_MATCHES: 'I found more than one match. Which one do you mean?',
    TIER2_FAILED: 'I could not complete that request. Please try again.',
    DISPATCH_READBACK: 'I heard: mark order #{id} as dispatched. Correct? Reply Yes or No.',
    DISPATCH_SAVED: 'Done. Order #{id} is marked as dispatched.',
    DISPATCH_CANCELLED: 'Okay. I did not change the order status.',
    DISPATCH_FAILED: 'I could not mark that order as dispatched. Please try again.',
    DISPUTE_ORDER_QUESTION: 'Which order has the problem? Please send the order number.',
    DISPUTE_CLARIFY: 'What happened, and which order has the problem?',
    DISPUTE_RECEIVED: 'I understand the problem is for order #{id}. The support team needs to review it.',
    M11: "Payment received for #{id}. Please dispatch the order, then say 'dispatched #{id}'.",
    M12: 'Order #{id} confirmed. Your delivery code is {code}. Give it to the rider only when you are happy with the item.',
    M13: 'Order #{id} delivered ☑ Payout of N{net} released (test mode).',
    M14: 'Your current selling price is {price}. Estimated gross margin has fallen from {old}% to {new}%. Would you like to update the price to {suggested}?',
    M15: 'Hello {customer}, this is a friendly reminder from {shop}. Your payment of N{amount} is due today. Please send it when you can. Thank you!',
    M16: 'Market report — {date}. Sales: N{sales} ({count}). Profit after cost: N{profit}. Low stock: {items}. Owing you: {debts}. {warnings}',
  }),
  pg: Object.freeze({
    M1: 'Welcome to EasyShop! I fit help you list goods, sell and show you your profit. Just send voice note or text. Wetin be your business name?',
    M17: 'I no understand that one. Abeg tell me wetin you want do.',
    M18: 'I no hear that one well. Abeg send the voice note again or type am.',
    LONG_VOICE: 'Please keep voice notes under one minute.',
    STALE_CONFIRM: 'Nothing dey wait for confirmation. Wetin you want do?',
    EXPIRED_CONFIRM: 'That request don expire. Abeg send am again.',
    COST_WARNING: 'Warning: cost pass selling price. Abeg check am well before you confirm.',
    PHOTO_WARNING: 'Your listing save without photo. Photo fit help am sell better.',
    CORRECTION_QUESTION: 'Which detail no correct: name, selling price, cost price or quantity?',
    CANCELLED: 'I don cancel am.',
    CONTINUE_PENDING: 'Your former request still dey wait. You want continue?',
    FLYER_READY: 'Your flyer don ready: {flyer_url}',
    FLYER_PENDING: 'Your listing don save. Flyer delay small and e go follow.',
    EDIT_SAVED: 'Done. I don update {name}.',
    STOCK_SAVED: 'Done. I add {qty} join {name} stock.',
    FLOOR_READBACK: 'I hear: set the lowest price for {name} to N{floor}, with up to {max_counter_offers} counter offers. E correct? Reply Yes or No.',
    NO_BARGAIN_READBACK: 'I hear: no bargain for {name}. E correct? Reply Yes or No.',
    FLOOR_SAVED: 'Done. I don update bargain settings for {name}.',
    HIDE_READBACK: 'You want make I hide {name} from your catalogue? Reply Yes or No.',
    HIDE_SAVED: 'Done. I don hide {name} from your catalogue.',
    TARGET_MARGIN_READBACK: 'You want make I set your target margin to {margin}%? Reply Yes or No.',
    TARGET_MARGIN_SAVED: 'Done. Your target margin don set to {margin}%.',
    TARGET_MARGIN_FAILED: 'I no fit update your target margin now. Abeg try again.',
    HELP: 'You fit list or edit product, manage stock and bargain, record sale or expense, and ask for stock or today report.',
    SALE_READBACK: 'I hear: you sell {quantity} {product_name} for N{total_amount}{customer_text}. E correct? Reply Yes or No.',
    EXPENSE_READBACK: 'I hear: expense of N{amount}{item_text}. E correct? Reply Yes or No.',
    COST_UPDATE_READBACK: 'I hear: update {product_name} cost to N{new_cost_price}{quantity_text}. E correct? Reply Yes or No.',
    RECORD_CONFIRMED: 'Confirmed. I dey send the record to the business system.',
    CREDIT_SALE_READBACK: 'I hear: {customer_name} owe N{amount}, due {due_date}{product_text}{phone_text}. E correct? Reply Yes or No.',
    DEBT_PAID_READBACK: 'You want make I mark {customer_name} debt as paid? Reply Yes or No.',
    SUPPLIER_PURCHASE_READBACK: 'I hear: you buy {quantity} {product} from {supplier} at N{cost_per_unit} each{amount_owed_text}. E correct? Reply Yes or No.',
    PAUSE_REMINDER_READBACK: 'You want make I pause reminder for {customer_name}? Reply Yes or No.',
    TIER2_NOT_FOUND: 'I no fit find that record. Abeg check the name and try again.',
    NO_ACTIVE_DEBT: 'I no fit find active debt for that customer.',
    MULTIPLE_MATCHES: 'I find more than one match. Which one you mean?',
    TIER2_FAILED: 'I no fit complete that request now. Abeg try again.',
    DISPATCH_READBACK: 'I hear: mark order #{id} as dispatched. E correct? Reply Yes or No.',
    DISPATCH_SAVED: 'Done. Order #{id} don dispatch.',
    DISPATCH_CANCELLED: 'Okay. I no change the order status.',
    DISPATCH_FAILED: 'I no fit mark that order as dispatched now. Abeg try again.',
    DISPUTE_ORDER_QUESTION: 'Which order get the problem? Abeg send the order number.',
    DISPUTE_CLARIFY: 'Wetin happen, and which order get the problem?',
    DISPUTE_RECEIVED: 'I understand say the problem na for order #{id}. Support team need check am.',
    M11: "Payment don enter for #{id}. Abeg send the order, then talk 'dispatched #{id}'.",
    M12: 'Order #{id} don confirm. Your delivery code na {code}. Give the rider only when you don see the item and e good.',
    M13: 'Order #{id} don reach ☑ Payout of N{net} don release (test mode).',
    M14: 'Your selling price now na {price}. Your margin don drop from {old}% to {new}%. You want make I change price to {suggested}?',
    M15: 'Hello {customer}, na friendly reminder from {shop}. Your N{amount} don reach due date today. Abeg send am when you fit. Thank you!',
    M16: 'Market report — {date}. Sales: N{sales} ({count}). Profit after cost: N{profit}. Wetin dey finish: {items}. Who owe you: {debts}. {warnings}',
  }),
});

function languageKey(language) {
  return /pidgin|\bpg\b/i.test(language ?? '') ? 'pg' : 'en';
}

function renderMessage(code, data = {}, language = 'English') {
  const key = languageKey(language);
  const price = formatNaira(data.selling_price_ngn ?? data.price ?? 0);
  const cost = formatNaira(data.cost_price_ngn ?? data.cost ?? 0);
  const values = {
    ...data,
    price,
    cost,
    floor: formatNaira(data.floor_price_ngn ?? data.floor ?? 0),
    total_amount: formatNaira(data.total_amount ?? 0),
    amount: formatNaira(data.amount ?? 0),
    new_cost_price: formatNaira(data.new_cost_price ?? 0),
    sales: formatNaira(data.sales ?? 0),
    profit: formatNaira(data.profit ?? 0),
    suggested: formatNaira(data.suggested ?? 0),
    net: formatNaira(data.net ?? 0),
    customer_text: data.customer ? ` to ${data.customer}` : '',
    item_text: data.item ? ` for ${data.item}` : '',
    quantity_text: data.quantity ? ` for ${data.quantity} units` : '',
    product_text: data.product ? ` for ${data.product}` : '',
    phone_text: data.phone ? `, phone ${data.phone}` : '',
    cost_per_unit: formatNaira(data.cost_per_unit ?? 0),
    amount_owed_text: data.amount_owed != null ? `, with N${formatNaira(data.amount_owed)} owed` : '',
    warnings: data.warnings ? String(data.warnings) : '',
  };
  const templates = {
    M2: key === 'pg'
      ? 'I hear: {name}, sell N{price}, cost N{cost}, stock {qty}. E correct? Reply Yes or No.'
      : 'I heard: {name}, sell N{price}, cost N{cost}, stock {qty}. Correct? Reply Yes or No.',
    M3: key === 'pg'
      ? 'E don land ☑ {name} dey live: {catalog_url}'
      : 'Done ☑ {name} is live: {catalog_url}',
    M4: key === 'pg'
      ? "You want make buyers bargain? Tell me the lowest price for {name}, or talk 'No bargain'."
      : "Want buyers to bargain? Tell me your lowest price for {name}, or say 'No bargain'.",
    M5: key === 'pg'
      ? '☑ {name} — N{price}. {qty} remain. Tap link make you order: {catalog_url}'
      : '☑ {name} — N{price}. Only {qty} available. Tap link to order: {catalog_url}',
    EDIT_READBACK: key === 'pg'
      ? 'I hear: change {name} {field} to {new_value}. E correct? Reply Yes or No.'
      : 'I heard: change {name} {field} to {new_value}. Correct? Reply Yes or No.',
    STOCK_READBACK: key === 'pg'
      ? 'I hear: add {qty} join {name} stock. E correct? Reply Yes or No.'
      : 'I heard: add {qty} to {name} stock. Correct? Reply Yes or No.',
    ...COPY[key],
  };
  const template = templates[code];
  if (!template) throw new Error(`Unknown message code: ${code}`);
  return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? '')).trimEnd();
}

module.exports = { COPY, formatNaira, languageKey, renderMessage };