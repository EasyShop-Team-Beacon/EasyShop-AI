# Day 15 fixes applied

| Fix | Verification |
| --- | --- |
| Move debt-paid recognition before credit-sale recognition | PG-003 regression passes |
| Add narrow existing routes for DEBT_QUERY, SET_DELIVERY_FEE, SEND_FLYER, DASHBOARD_LINK and explicit APPROVE_PRICE_CHANGE | 10 English/Pidgin regressions pass |
| Parse decimal `k` supplier unit costs without splitting at the decimal | 4.8k and 12.5k tests pass |
| Preserve raw supplier fields and prohibit computed totals | Contract assertion passes |
| Remove provider error message text from structured logs | Source/security scan passes |
| Reconcile ten legacy English/Pidgin expectations with the frozen Tier 2 contract | Run 8 passes 239/239 with no expected-entity failure |

The fixes add no new product feature and preserve confirmation gates.
