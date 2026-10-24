# Golden-set coverage matrix

**Verified:** 2026-10-24 (Africa/Lagos)
**Sources:** `english-messages.csv` and `pidgin-messages.csv`

| Intent | English count | Pidgin count | Combined count |
| --- | ---: | ---: | ---: |
| LIST_PRODUCT | 3 | 2 | 5 |
| RECORD_SALE | 9 | 4 | 13 |
| RECORD_CREDIT_SALE | 1 | 1 | 2 |
| MARK_DEBT_PAID | 1 | 1 | 2 |
| RECORD_SUPPLIER_PURCHASE | 1 | 1 | 2 |
| RECORD_EXPENSE | 7 | 4 | 11 |
| RECORD_COST_UPDATE | 7 | 4 | 11 |
| DAILY_REPORT | 7 | 4 | 11 |
| STOCK_QUERY | 7 | 4 | 11 |
| DEBT_QUERY | 1 | 1 | 2 |
| CUSTOMER_QUERY | 1 | 1 | 2 |
| CUSTOMER_HISTORY | 1 | 1 | 2 |
| EDIT_PRODUCT | 2 | 4 | 6 |
| ADD_STOCK | 3 | 3 | 6 |
| HIDE_PRODUCT | 1 | 1 | 2 |
| SET_FLOOR_PRICE | 1 | 1 | 2 |
| SET_TARGET_MARGIN | 1 | 1 | 2 |
| SET_DELIVERY_FEE | 1 | 1 | 2 |
| MARK_DISPATCHED | 6 | 6 | 12 |
| PAUSE_REMINDER | 1 | 1 | 2 |
| SEND_FLYER | 1 | 1 | 2 |
| DASHBOARD_LINK | 1 | 1 | 2 |
| APPROVE_PRICE_CHANGE | 5 | 3 | 8 |
| CONFIRM | 5 | 2 | 7 |
| DENY | 3 | 2 | 5 |
| CANCEL | 1 | 1 | 2 |
| HELP | 1 | 1 | 2 |
| UNKNOWN | 9 | 8 | 17 |
| BUYER_OFFER | 9 | 9 | 18 |
| BUYER_ACCEPT | 5 | 5 | 10 |
| BUYER_UNKNOWN | 4 | 4 | 8 |
| **Total** | **106** | **83** | **189** |

Every PRD 17.2 intent has at least two labelled examples across the combined
set. The original 60-message baseline, six Day 3 additions, and six Day 4
additions are structurally validated. The Day 3 additions and Day 4 rows
`PG-031` through `PG-036` passed native-speaker read-aloud review on 2026-10-23
(Africa/Lagos).

The Day 6 buyer slice adds 12 messages and brings the set to 108, above the PRD
17.12 target of 100+. English and Pidgin buyer coverage are both 18 messages.
The six new Day 6 Pidgin rows and `EN-BUY-018` passed native-speaker read-aloud
review on 2026-10-24 (Africa/Lagos).

Days 7–8 add 58 KNOW messages: 40 English and 18 Pidgin.

Day 10 adds 23 messages: ten MARK_DISPATCHED variants, eleven structured
dispute-language reports represented outside the PRD seller-intent set, and
two deliberately unclear dispute messages. The combined set is now 189,
safely above the PRD 17.12 target. Native-speaker review for the 11 Day 10
Pidgin rows, phrase section and two prompt files was approved on 2026-10-24
(Africa/Lagos).
