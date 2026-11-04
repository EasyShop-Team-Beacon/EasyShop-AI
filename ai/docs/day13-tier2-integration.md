# Day 13 Tier 2 integration

| Flow | Local handshake |
| --- | --- |
| RECORD_CREDIT_SALE | extract → read-back → Yes → `POST /api/v1/debts` adapter |
| MARK_DEBT_PAID | extract → read-back → Yes → `PATCH /api/v1/debts/:id/pay` adapter |
| RECORD_SUPPLIER_PURCHASE | raw entities → read-back → Yes → supplier adapter; no AI total |
| CUSTOMER_QUERY | classify → `GET /api/v1/customers/top`; no confirmation |
| CUSTOMER_HISTORY | extract → `GET /api/v1/customers/:id`; no confirmation |
| PAUSE_REMINDER | extract → read-back → Yes → `PATCH /api/v1/debts/:id/cancel` adapter |

All handshakes pass with deterministic adapters. Live Backend integration is pending.
