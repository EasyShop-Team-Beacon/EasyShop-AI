# AI to Backend KNOW interface

**AI-side freeze:** 2026-10-24 (Africa/Lagos)
**Backend acknowledgement:** Pending external confirmation

The AI extracts and interprets. Backend owns persistence, stock checks, cost snapshots, Margin Guard arithmetic, report calculations, and price changes.

| Intent | AI payload | Confirmation | Backend action |
| --- | --- | --- | --- |
| `RECORD_SALE` | `product_name`, `quantity`, `total_amount`; optional `customer` | Read back; explicit Yes | `POST /api/v1/sales`; snapshot `unit_cost_at_sale_ngn`; decrement stock |
| `RECORD_EXPENSE` | `amount`; optional `item`, `category` | Read back; explicit Yes | `POST /api/v1/expenses` |
| `RECORD_COST_UPDATE` | `product_name`, `new_cost_price`; optional `quantity` | Read back; explicit Yes | `POST /api/v1/products/:id/cost`; Backend invokes Margin Guard |
| `DAILY_REPORT` | `{}` | None; query only | `GET /api/v1/reports/daily`; Backend fills M16 |
| `STOCK_QUERY` | optional `product_name` | None; query only | Read products table; all products or clarification when absent |
| `APPROVE_PRICE_CHANGE` | `confirmation:true` and opaque `suggestion_id` from context | Pending-suggestion context is mandatory | `PUT /api/v1/products/:id` using Backend's already-computed suggestion |

## Boundary and errors

- The AI never receives private buyer-facing floor/cost data, chooses a price, computes margin, or computes report figures.
- Missing/zero/negative required amounts, ambiguous/not-found products, and sale quantity above available stock block persistence.
- `Yes` is `APPROVE_PRICE_CHANGE` only with `pendingPriceSuggestion:true`; otherwise it is `CONFIRM`. Pending `No` is `DENY`; pending `Maybe` is `UNKNOWN`.
- Backend should return a stable product/suggestion identifier in context. The AI echoes only the opaque suggestion ID, never a selected price.

## Open Backend confirmations

Backend must acknowledge this contract, confirm its exact request/response field names, and verify the live endpoints. Until then, the AI-side contract is frozen but cross-track integration is not complete.
