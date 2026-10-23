# Golden-set coverage matrix

**Verified:** 2026-10-23 (Africa/Lagos)
**Sources:** `english-messages.csv` and `pidgin-messages.csv`

| Intent | English count | Pidgin count | Combined count |
| --- | ---: | ---: | ---: |
| LIST_PRODUCT | 3 | 2 | 5 |
| RECORD_SALE | 1 | 1 | 2 |
| RECORD_CREDIT_SALE | 1 | 1 | 2 |
| MARK_DEBT_PAID | 1 | 1 | 2 |
| RECORD_SUPPLIER_PURCHASE | 1 | 1 | 2 |
| RECORD_EXPENSE | 1 | 1 | 2 |
| RECORD_COST_UPDATE | 1 | 1 | 2 |
| DAILY_REPORT | 1 | 1 | 2 |
| STOCK_QUERY | 1 | 1 | 2 |
| DEBT_QUERY | 1 | 1 | 2 |
| CUSTOMER_QUERY | 1 | 1 | 2 |
| CUSTOMER_HISTORY | 1 | 1 | 2 |
| EDIT_PRODUCT | 2 | 4 | 6 |
| ADD_STOCK | 3 | 3 | 6 |
| HIDE_PRODUCT | 1 | 1 | 2 |
| SET_FLOOR_PRICE | 1 | 1 | 2 |
| SET_TARGET_MARGIN | 1 | 1 | 2 |
| SET_DELIVERY_FEE | 1 | 1 | 2 |
| MARK_DISPATCHED | 1 | 1 | 2 |
| PAUSE_REMINDER | 1 | 1 | 2 |
| SEND_FLYER | 1 | 1 | 2 |
| DASHBOARD_LINK | 1 | 1 | 2 |
| APPROVE_PRICE_CHANGE | 1 | 1 | 2 |
| CONFIRM | 2 | 2 | 4 |
| DENY | 2 | 2 | 4 |
| CANCEL | 1 | 1 | 2 |
| HELP | 1 | 1 | 2 |
| UNKNOWN | 2 | 1 | 3 |
| BUYER_OFFER | 7 | 7 | 14 |
| BUYER_ACCEPT | 3 | 3 | 6 |
| BUYER_UNKNOWN | 2 | 2 | 4 |
| **Total** | **48** | **48** | **96** |

Every PRD 17.2 intent has at least two labelled examples across the combined
set. The original 60-message baseline, six Day 3 additions, and six Day 4
additions are structurally validated. The Day 3 additions and Day 4 rows
`PG-031` through `PG-036` passed native-speaker read-aloud review on 2026-10-23
(Africa/Lagos).

The Day 5 buyer slice adds 24 messages and brings the set to 96, four short of
the PRD 17.12 target of 100+. The 12 new Pidgin rows passed the Day 5
native-speaker read-aloud gate on 2026-10-23 (Africa/Lagos).
