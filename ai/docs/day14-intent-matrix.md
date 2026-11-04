# Day 14 intent matrix

| Area | Covered intents/actions | Evidence |
| --- | --- | --- |
| LIST | LIST_PRODUCT, EDIT_PRODUCT, ADD_STOCK, HIDE_PRODUCT, SET_FLOOR_PRICE, SET_TARGET_MARGIN | run 8; LIST flow tests |
| SELL | BUYER_OFFER, BUYER_ACCEPT, BUYER_UNKNOWN | run 8; PRD 17.8 cases |
| KNOW | RECORD_SALE, RECORD_EXPENSE, RECORD_COST_UPDATE, DAILY_REPORT, STOCK_QUERY, APPROVE_PRICE_CHANGE | run 8; KNOW contract tests |
| Tier 2 fulfilment | MARK_DISPATCHED, DISPUTE_REPORT | Day 10, 23/23 |
| Tier 2 business | RECORD_CREDIT_SALE, MARK_DEBT_PAID, RECORD_SUPPLIER_PURCHASE, CUSTOMER_QUERY, CUSTOMER_HISTORY, PAUSE_REMINDER | Day 13, 50/50 |
| Controls | CONFIRM, DENY, CANCEL, HELP, UNKNOWN | prompt tests and flow tests |
| Optional routing | DEBT_QUERY, SET_DELIVERY_FEE, SEND_FLYER, DASHBOARD_LINK | Day 16 hardening regression |

Every listed path has at least deterministic classification evidence. Mutation paths remain confirmation-gated.
