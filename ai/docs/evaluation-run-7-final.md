# Evaluation run 7 final

Date: 2026-10-24 (Africa/Lagos). Source: combined golden set and production deterministic interpreters. Provider calls: 0.

- Combined size: **239** messages (131 English, 108 Nigerian Pidgin), above the PRD 17.12 minimum of 100.
- Combined intent accuracy: **226/239 = 94.56%**.
- English: **125/131 = 95.42%**. Pidgin: **101/108 = 93.52%**.
- New six-intent set: **50/50 intent and 50/50 exact entities = 100%**.
- New-set entity F1: customer_name, amount, due_date, product, phone, supplier, quantity, cost_per_unit and amount_owed are each **1.000** on labelled occurrences.
- CUSTOMER_QUERY on the new set: **7/7**. Day 10/11 `order_id` F1: **1.000**.

| Intent | EN | PG |
| --- | ---: | ---: |
| LIST_PRODUCT | 3 | 2 |
| RECORD_SALE | 9 | 4 |
| RECORD_CREDIT_SALE | 6 | 6 |
| MARK_DEBT_PAID | 5 | 5 |
| RECORD_SUPPLIER_PURCHASE | 6 | 6 |
| RECORD_EXPENSE | 7 | 4 |
| RECORD_COST_UPDATE | 7 | 4 |
| DAILY_REPORT | 7 | 4 |
| STOCK_QUERY | 7 | 4 |
| DEBT_QUERY | 1 | 1 |
| CUSTOMER_QUERY | 4 | 4 |
| CUSTOMER_HISTORY | 5 | 5 |
| EDIT_PRODUCT | 2 | 4 |
| ADD_STOCK | 3 | 3 |
| HIDE_PRODUCT | 1 | 1 |
| SET_FLOOR_PRICE | 1 | 1 |
| SET_TARGET_MARGIN | 1 | 1 |
| SET_DELIVERY_FEE | 1 | 1 |
| MARK_DISPATCHED | 6 | 6 |
| PAUSE_REMINDER | 5 | 5 |
| SEND_FLYER | 1 | 1 |
| DASHBOARD_LINK | 1 | 1 |
| APPROVE_PRICE_CHANGE | 5 | 3 |
| CONFIRM | 5 | 2 |
| DENY | 3 | 2 |
| CANCEL | 1 | 1 |
| HELP | 1 | 1 |
| UNKNOWN | 9 | 8 |
| BUYER_OFFER | 9 | 9 |
| BUYER_ACCEPT | 5 | 5 |
| BUYER_UNKNOWN | 4 | 4 |

The 13 misses are legacy labels/routes listed in `day13-cutlist.md`. These are real deterministic results, not live-provider results.
