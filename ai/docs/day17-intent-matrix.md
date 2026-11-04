# Day 17 rehearsal intent matrix

All rows below passed deterministic classification/extraction in the 239-row run and targeted flow tests.

| Area | Intents/contracts | Result |
| --- | --- | --- |
| LIST | LIST_PRODUCT, CONFIRM, DENY, CANCEL, EDIT_PRODUCT, ADD_STOCK, HIDE_PRODUCT | Pass |
| SELL | BUYER_OFFER, BUYER_ACCEPT, BUYER_UNKNOWN, SET_FLOOR_PRICE, SET_TARGET_MARGIN, MARK_DISPATCHED | Pass |
| KNOW | RECORD_SALE, RECORD_EXPENSE, RECORD_COST_UPDATE, DAILY_REPORT, STOCK_QUERY, APPROVE_PRICE_CHANGE | Pass |
| Tier 2 | RECORD_CREDIT_SALE, MARK_DEBT_PAID, RECORD_SUPPLIER_PURCHASE, CUSTOMER_QUERY, CUSTOMER_HISTORY, PAUSE_REMINDER, DEBT_QUERY, SEND_FLYER, DASHBOARD_LINK | Pass |
| Support | SET_DELIVERY_FEE, HELP, UNKNOWN, dispute report | Pass |

This matrix proves the AI boundary. Live Backend mutations, catalog/payment transport and persistence are not implied.
