# Backend Tier 2 interface

## MARK_DISPATCHED

AI extracts a stated `order_id`, reads it back, and waits for an explicit
Yes. Only then may the application adapter call:

```text
PATCH /api/v1/orders/:id/dispatch
```

The AI service expects an adapter method shaped as:

```js
ordersApi.markDispatched(orderId)
```

Backend owns authentication, seller/order authorization, order lookup,
idempotency, state-transition validation, persistence, audit history, HTTP
status codes and response data. AI must not infer success from the seller's
message.

## Dispute reports

AI returns only:

```json
{"type":"dispute_report","reason":"not_received","reporter":"buyer","order_id":"1043"}
```

`order_id` is omitted when the user did not state it. Backend owns dispute
creation, evidence, assignment, decisions, refunds, payouts and notifications.
No live dispute endpoint is assumed in this repository.

## Test boundary

Automated tests use deterministic adapters. They prove the AI calls the adapter
only after confirmation and passes the stated identifier unchanged. They do
not prove a live Backend deployment accepts the request.
