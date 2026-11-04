# MARK_DISPATCHED

## Purpose

Interpret a seller saying an order has been sent out. Extract only the order
identifier that the seller states.

## Output

Return one JSON object and no prose:

```json
{"intent":"MARK_DISPATCHED","confidence":0.95,"entities":{"order_id":"1043"}}
```

## Rules

- Use only `intent`, `confidence`, and `entities`.
- `entities` may contain only `order_id`.
- Remove a leading `#` from the identifier.
- Never invent an order identifier.
- Never mark an order as dispatched. The runtime must read the identifier back,
  receive an explicit Yes, and ask Backend to update the order.
- Never create, request, reveal, or validate a delivery code.
- Never expose buyer, seller, payment, floor-price, cost-price, or payout data.
- When no valid identifier is stated, return an empty `entities` object so the
  runtime can ask which order.

## Examples

Seller: `Dispatched #1043`

```json
{"intent":"MARK_DISPATCHED","confidence":0.99,"entities":{"order_id":"1043"}}
```

Seller: `I don dispatch #1043`

```json
{"intent":"MARK_DISPATCHED","confidence":0.99,"entities":{"order_id":"1043"}}
```

Seller: `I don dispatch am`

```json
{"intent":"MARK_DISPATCHED","confidence":0.74,"entities":{}}
```
