# Day 7 plan

Days 7–8 start the KNOW workflow. The AI Track will implement and harden:

1. `RECORD_SALE` extraction, validation, read-back, explicit confirmation, and Backend contract.
2. `RECORD_EXPENSE` extraction and confirmation.
3. `RECORD_COST_UPDATE` with product matching and amount validation.
4. `DAILY_REPORT` and natural English/Pidgin report output.
5. `STOCK_QUERY` with product disambiguation.
6. `APPROVE_PRICE_CHANGE` with explicit confirmation and safe ownership boundaries.
7. Golden-set growth, prompt tests, evaluation run 4, edge cases, quota, and latency evidence.

The SELL runtime remains regression-protected. Backend still owns deterministic bargaining and order creation; AI only interprets buyer messages.
