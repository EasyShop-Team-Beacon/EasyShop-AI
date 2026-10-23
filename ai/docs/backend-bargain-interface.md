# AI ↔ Backend Bargain Bot interface

**Status:** AI candidate contract complete; Backend agreement pending.

## Request

Backend's `POST /api/v1/bargain/:sessionId/offer` passes only:

```json
{"message":"raw buyer message","context":{"product_id":"id","listed_price":45000,"counters_made":0,"previous_offer":null}}
```

The AI must not receive `floor_price`, `cost_price`, or `max_counter_offers`.

## Response

Exactly one of:

```json
{"type":"offer","amount_ngn":30000}
{"type":"accept"}
{"type":"unknown","reason":"off-topic"}
```

The response never contains a counter amount, floor, cost price, maximum counters, decided price, or buyer-facing copy.

## Ownership and routing

Backend calls the interpreter, applies the PRD 17.8 deterministic state machine, and sends M6, M7, M8, or M9. AI only interprets words. Acceptance means the buyer accepted the pending counter; Backend validates session state and creates the order through its accept route.

Rate limits are enforced by Backend: 20 requests/minute per buyer for Bargain Bot and 30 requests/minute per IP for the simulator.

## Agreement gate

- AI contract implementation: complete.
- Backend owner approval: pending external confirmation.
- Live endpoint wiring: pending Backend.
