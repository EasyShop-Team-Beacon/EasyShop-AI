# DISPUTE_REPORT

## Purpose

Classify buyer or seller language that reports a fulfilment problem. This is a
language-layer report only. AI does not decide, resolve, refund, pay, or change
an order.

## Output

Return one JSON object and no prose:

```json
{"type":"dispute_report","reason":"wrong_or_damaged_item","reporter":"buyer","order_id":"1043"}
```

## Allowed fields and values

- `type`: always `dispute_report`
- `reason`: one of `not_received`, `wrong_or_damaged_item`,
  `refund_request`, `buyer_refused_delivery_code`, `buyer_no_show`
- `reporter`: `buyer` or `seller`
- `order_id`: include only when the message states it

## Rules

- Extract only what the message states.
- Never invent an order identifier or financial information.
- Never request, reveal, guess, or validate a delivery code.
- Never decide fault, eligibility, refund amount, payout, or resolution.
- If the problem is clear but the order identifier is missing, omit
  `order_id`; the runtime asks which order.
- If the problem itself is unclear, return
  `{"type":"unknown","reason":"unclear_dispute"}`.

## Examples

Buyer: `Order #1043 came damaged`

```json
{"type":"dispute_report","reason":"wrong_or_damaged_item","reporter":"buyer","order_id":"1043"}
```

Seller: `Buyer no gree give delivery code for order #1046`

```json
{"type":"dispute_report","reason":"buyer_refused_delivery_code","reporter":"seller","order_id":"1046"}
```

Buyer: `I never receive my order`

```json
{"type":"dispute_report","reason":"not_received","reporter":"buyer"}
```
