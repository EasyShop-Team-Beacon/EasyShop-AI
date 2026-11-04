# Evaluation run 4 final

**Date:** 2026-10-24T00:15:32.623Z
**Mode:** rule-based
**Configured instruction model:** openai/gpt-oss-20b
**Configured fallback model:** openai/gpt-oss-120b
**Examples:** 166
**Prediction sources:** provider 0; deterministic seller route 0; rule-based route 166; provider fallback 0
**Provider tokens:** 0

> Provider status: a full live run was attempted on 2026-10-24 and stopped after about 40 minutes of sustained HTTP 429 rate limiting. No partial predictions were saved. The figures below are the complete deterministic fallback baseline, not the PRD provider benchmark.

## Results

| Metric | Result | PRD target |
| --- | ---: | ---: |
| Intent accuracy overall | 83.1% | >90% |
| Intent accuracy English | 84.0% | — |
| Intent accuracy Pidgin | 81.9% | >80% |
| Priority + buyer-offer entity F1 | 92.4% | Report result |
| LIST flow golden-set task success | 40.0% | Day 4 checkpoint |
| Day 3–4 end-to-end task success | 87.2% | Report result |
| BUYER_OFFER accuracy | 100.0% | Report result |
| BUYER_ACCEPT accuracy | 100.0% | Report result |
| BUYER_UNKNOWN accuracy | 100.0% | Report result |
| Buyer offer amount accuracy | 100.0% | Report result |
| SELL AI-half end-to-end success | 100.0% | 100% worked cases |
| KNOW entity F1 | 100.0% | Report result |
| KNOW AI-half end-to-end success | 100.0% | 100% worked cases |
| DAILY_REPORT classification accuracy | 100.0% | 100% worked cases |
| APPROVE_PRICE_CHANGE classification accuracy | 100.0% | 100% worked cases |

## Entity precision, recall and F1

| Entity | Precision | Recall | F1 |
| --- | ---: | ---: | ---: |
| product_name | 82.4% | 82.4% | 82.4% |
| selling_price_ngn | 66.7% | 40.0% | 50.0% |
| cost_price_ngn | 100.0% | 80.0% | 88.9% |
| quantity | 100.0% | 100.0% | 100.0% |
| field | 100.0% | 100.0% | 100.0% |
| new_value | 100.0% | 100.0% | 100.0% |
| amount_ngn | 100.0% | 100.0% | 100.0% |
| total_amount | 0.0% | 0.0% | 0.0% |
| amount | 0.0% | 0.0% | 0.0% |
| new_cost_price | 0.0% | 0.0% | 0.0% |
| customer | 0.0% | 0.0% | 0.0% |

### KNOW entities

| Entity | Precision | Recall | F1 |
| --- | ---: | ---: | ---: |
| product_name | 100.0% | 100.0% | 100.0% |
| quantity | 100.0% | 100.0% | 100.0% |
| total_amount | 100.0% | 100.0% | 100.0% |
| customer | 100.0% | 100.0% | 100.0% |
| amount | 100.0% | 100.0% | 100.0% |
| item | 100.0% | 100.0% | 100.0% |
| new_cost_price | 100.0% | 100.0% | 100.0% |

## Comparison with run 3

| Metric | Run 3 | Run 4 | Change |
| --- | ---: | ---: | ---: |
| Intent accuracy overall | 98.1% | 83.1% | -15.0% |
| Intent accuracy English | 100.0% | 84.0% | -16.0% |
| Intent accuracy Pidgin | 96.3% | 81.9% | -14.4% |
| Entity F1 | 94.7% | 92.4% | -2.3% |
| End-to-end task success | 90.7% | 87.2% | -3.5% |

Run 4 changes: six KNOW intents, context-gated approval, record confirmation flow, report/stock queries, 58 KNOW golden-set rows, and PRD 17.9/17.10 AI-side acceptance fixtures were added.

## Latency and voice evidence

- Provider text-classification p95: not measured in rule-only mode (NFR target: under 5,000 ms for 95% of text replies).
- Observed primary instruction-model peak: 0 tokens in a rolling 60-second window.
- Observed provider fallback-model usage: 0 requests and 0 tokens; rule-based fallback handled 0 provider failures.
- Voice evidence: the labelled smoke sample was exact and the 30-second latency test passed, but one labelled sample is insufficient to substantiate the >85% transcription-accuracy target.

## Failure analysis

| ID | Text | Expected intent | Predicted intent | Expected entities | Predicted entities | Confidence | Category |
| --- | --- | --- | --- | --- | --- | ---: | --- |
| EN-003 | Give Chinedu one standing fan on credit for ₦45,000; he will pay next week. | RECORD_CREDIT_SALE | UNKNOWN | `{"customer_name":"Chinedu","product_name":"standing fan","quantity":1,"total_amount_ngn":45000,"due_date_text":"next week"}` | `{}` | 0.45 | intent misclassification |
| EN-004 | Ngozi has paid the 25k she owed me. | MARK_DEBT_PAID | RECORD_EXPENSE | `{"customer_name":"Ngozi","amount_paid_ngn":25000}` | `{"amount":25000}` | 0.94 | intent misclassification |
| EN-005 | I bought 20 cartons of noodles from Mama T for 96,000 naira. | RECORD_SUPPLIER_PURCHASE | UNKNOWN | `{"supplier_name":"Mama T","product_name":"cartons of noodles","quantity":20,"total_cost_ngn":96000}` | `{}` | 0.45 | intent misclassification |
| EN-006 | I paid 5k for delivery this morning. | RECORD_EXPENSE | RECORD_EXPENSE | `{"expense_type":"delivery","amount_ngn":5000,"expense_date_text":"this morning"}` | `{"amount":5000,"item":"delivery this morning"}` | 0.94 | entity missing or incorrectly normalised |
| EN-007 | Update the cost price of the brown sandals to ₦12,500. | RECORD_COST_UPDATE | EDIT_PRODUCT | `{"product_name":"brown sandals","cost_price_ngn":12500}` | `{"product_name":"brown sandals","field":"cost_price","new_value":12500}` | 0.91 | intent misclassification |
| EN-009 | How many black T-shirts do I have left? | STOCK_QUERY | UNKNOWN | `{"product_name":"black T-shirts"}` | `{}` | 0.45 | intent misclassification |
| EN-010 | Who still owes me money? | DEBT_QUERY | UNKNOWN | `{}` | `{}` | 0.45 | intent misclassification |
| EN-011 | Show me Amina's customer details. | CUSTOMER_QUERY | CUSTOMER_QUERY | `{"customer_name":"Amina"}` | `{}` | 0.91 | entity missing or incorrectly normalised |
| EN-012 | What has Emeka bought from me before? | CUSTOMER_HISTORY | UNKNOWN | `{"customer_name":"Emeka"}` | `{}` | 0.45 | intent misclassification |
| EN-015 | Hide the old leather belt from my catalogue. | HIDE_PRODUCT | UNKNOWN | `{"product_name":"old leather belt"}` | `{}` | 0.45 | intent misclassification |
| EN-016 | Set the lowest price for the heels to 32k. | SET_FLOOR_PRICE | SET_FLOOR_PRICE | `{"product_name":"heels","floor_price_ngn":32000}` | `{"product_name":"heels","floor_price_ngn":32000,"negotiation_enabled":true,"max_counter_offers":2}` | 0.92 | unexpected extra entity |
| EN-017 | Set my target margin to 25 percent. | SET_TARGET_MARGIN | UNKNOWN | `{"target_margin_percent":25}` | `{}` | 0.45 | intent misclassification |
| EN-018 | Delivery fee for Lekki should be ₦3,500. | SET_DELIVERY_FEE | UNKNOWN | `{"location":"Lekki","delivery_fee_ngn":3500}` | `{}` | 0.45 | intent misclassification |
| EN-019 | Order ES-104 has gone out for delivery. | MARK_DISPATCHED | UNKNOWN | `{"order_id":"ES-104"}` | `{}` | 0.45 | intent misclassification |
| EN-020 | Pause the reminder for Blessing until Friday. | PAUSE_REMINDER | UNKNOWN | `{"customer_name":"Blessing","resume_date_text":"Friday"}` | `{}` | 0.45 | intent misclassification |
| EN-021 | Send the new-arrivals flyer to my customers. | SEND_FLYER | UNKNOWN | `{"flyer_name":"new arrivals","audience":"customers"}` | `{}` | 0.45 | intent misclassification |
| EN-022 | Send me my dashboard link. | DASHBOARD_LINK | UNKNOWN | `{}` | `{}` | 0.45 | intent misclassification |
| EN-023 | Approve the suggested price change for the blue gown. | APPROVE_PRICE_CHANGE | UNKNOWN | `{"product_name":"blue gown"}` | `{}` | 0.45 | intent misclassification |
| EN-026 | Cancel what I was doing. | CANCEL | CANCEL | `{"target":"pending_action"}` | `{}` | 0.95 | entity missing or incorrectly normalised |
| EN-029 | List the cream office shoes: 6 pairs, forty-five thousand selling price, 28k cost. | LIST_PRODUCT | LIST_PRODUCT | `{"product_name":"cream office shoes","quantity":6,"selling_price_ngn":45000,"cost_price_ngn":28000}` | `{"product_name":"cream office shoes","quantity":6}` | 0.93 | entity missing or incorrectly normalised |
| EN-031 | I received 10 more packs of the small hair cream; add them to stock. | ADD_STOCK | ADD_STOCK | `{"product_name":"small hair cream","quantity":10,"unit":"packs"}` | `{"product_name":"small hair cream","quantity":10}` | 0.92 | entity missing or incorrectly normalised |
| EN-035 | Put the yellow polo in my shop: ten pieces, ₦45,000 each, cost is thirty thousand. | LIST_PRODUCT | LIST_PRODUCT | `{"product_name":"yellow polo","quantity":10,"selling_price_ngn":45000,"cost_price_ngn":30000}` | `{"product_name":"yellow polo in my shop","cost_price_ngn":30000,"quantity":10}` | 0.93 | entity missing or incorrectly normalised |
| EN-036 | Add five more of that one. | ADD_STOCK | ADD_STOCK | `{"product_name":"that one","quantity":5}` | `{"product_name":"of that one","quantity":5}` | 0.92 | entity missing or incorrectly normalised |
| PG-003 | Ngozi don pay the 25k wey she owe me. | MARK_DEBT_PAID | MARK_DEBT_PAID | `{"customer_name":"Ngozi","amount_paid_ngn":25000}` | `{}` | 0.90 | entity missing or incorrectly normalised |
| PG-005 | Lowest price for the heels na 32k. | SET_FLOOR_PRICE | SET_FLOOR_PRICE | `{"product_name":"heels","floor_price_ngn":32000}` | `{"product_name":"heels","floor_price_ngn":32000,"negotiation_enabled":true,"max_counter_offers":2}` | 0.92 | unexpected extra entity |
| PG-006 | Give Chinedu one standing fan on credit, e go pay next week. | RECORD_CREDIT_SALE | UNKNOWN | `{"customer_name":"Chinedu","product_name":"standing fan","quantity":1,"due_date_text":"next week"}` | `{}` | 0.45 | intent misclassification |
| PG-007 | I buy 20 cartons of noodles from Mama T for 96k. | RECORD_SUPPLIER_PURCHASE | UNKNOWN | `{"supplier_name":"Mama T","product_name":"cartons of noodles","quantity":20,"total_cost_ngn":96000}` | `{}` | 0.45 | intent misclassification |
| PG-008 | I pay 5k for delivery this morning. | RECORD_EXPENSE | RECORD_EXPENSE | `{"expense_type":"delivery","amount_ngn":5000,"expense_date_text":"this morning"}` | `{"amount":5000,"item":"delivery this morning"}` | 0.94 | entity missing or incorrectly normalised |
| PG-009 | Abeg update the cost price of brown sandals to 12,500. | RECORD_COST_UPDATE | EDIT_PRODUCT | `{"product_name":"brown sandals","cost_price_ngn":12500}` | `{"product_name":"brown sandals","field":"cost_price","new_value":12500}` | 0.91 | intent misclassification |
| PG-010 | Who still dey owe me money? | DEBT_QUERY | UNKNOWN | `{}` | `{}` | 0.45 | intent misclassification |
| PG-011 | Find Amina customer details for me. | CUSTOMER_QUERY | CUSTOMER_QUERY | `{"customer_name":"Amina"}` | `{}` | 0.91 | entity missing or incorrectly normalised |
| PG-012 | Wetin Emeka don buy from me before? | CUSTOMER_HISTORY | UNKNOWN | `{"customer_name":"Emeka"}` | `{}` | 0.45 | intent misclassification |
| PG-013 | Comot the old leather belt from my catalogue. | HIDE_PRODUCT | UNKNOWN | `{"product_name":"old leather belt"}` | `{}` | 0.45 | intent misclassification |
| PG-014 | Make my target margin be 25 percent. | SET_TARGET_MARGIN | UNKNOWN | `{"target_margin_percent":25}` | `{}` | 0.45 | intent misclassification |
| PG-015 | Delivery fee for Lekki make e be ₦3,500. | SET_DELIVERY_FEE | UNKNOWN | `{"location":"Lekki","delivery_fee_ngn":3500}` | `{}` | 0.45 | intent misclassification |
| PG-016 | Order ES-104 don dispatch, update the status. | MARK_DISPATCHED | UNKNOWN | `{"order_id":"ES-104"}` | `{}` | 0.45 | intent misclassification |
| PG-017 | Pause Blessing reminder till Friday. | PAUSE_REMINDER | UNKNOWN | `{"customer_name":"Blessing","resume_date_text":"Friday"}` | `{}` | 0.45 | intent misclassification |
| PG-018 | Send the new-arrivals flyer give my customers. | SEND_FLYER | UNKNOWN | `{"flyer_name":"new arrivals","audience":"customers"}` | `{}` | 0.45 | intent misclassification |
| PG-019 | Abeg send my dashboard link. | DASHBOARD_LINK | UNKNOWN | `{}` | `{}` | 0.45 | intent misclassification |
| PG-020 | Approve the new price for the blue gown. | APPROVE_PRICE_CHANGE | UNKNOWN | `{"product_name":"blue gown"}` | `{}` | 0.45 | intent misclassification |
| PG-021 | Cancel wetin I dey do. | CANCEL | CANCEL | `{"target":"pending_action"}` | `{}` | 0.95 | entity missing or incorrectly normalised |
| PG-024 | That black one, update am to 40k. | EDIT_PRODUCT | EDIT_PRODUCT | `{"product_name":"that black one","field":"selling_price","new_value":40000}` | `{"product_name":"That black one","field":"selling_price","new_value":40000}` | 0.91 | entity missing or incorrectly normalised |
| PG-030 | Abeg list this red gown, ten pieces, selling ₦45,000, cost thirty thousand. | LIST_PRODUCT | LIST_PRODUCT | `{"product_name":"red gown","quantity":10,"selling_price_ngn":45000,"cost_price_ngn":30000}` | `{"product_name":"red gown","selling_price_ngn":45,"cost_price_ngn":30000,"quantity":10}` | 0.93 | entity missing or incorrectly normalised |

## Confusion matrix (observed pairs)

| Expected → predicted | Count |
| --- | ---: |
| ADD_STOCK → ADD_STOCK | 6 |
| APPROVE_PRICE_CHANGE → APPROVE_PRICE_CHANGE | 6 |
| APPROVE_PRICE_CHANGE → UNKNOWN | 2 |
| BUYER_ACCEPT → BUYER_ACCEPT | 10 |
| BUYER_OFFER → BUYER_OFFER | 18 |
| BUYER_UNKNOWN → BUYER_UNKNOWN | 8 |
| CANCEL → CANCEL | 2 |
| CONFIRM → CONFIRM | 7 |
| CUSTOMER_HISTORY → UNKNOWN | 2 |
| CUSTOMER_QUERY → CUSTOMER_QUERY | 2 |
| DAILY_REPORT → DAILY_REPORT | 11 |
| DASHBOARD_LINK → UNKNOWN | 2 |
| DEBT_QUERY → UNKNOWN | 2 |
| DENY → DENY | 5 |
| EDIT_PRODUCT → EDIT_PRODUCT | 6 |
| HELP → HELP | 2 |
| HIDE_PRODUCT → UNKNOWN | 2 |
| LIST_PRODUCT → LIST_PRODUCT | 5 |
| MARK_DEBT_PAID → MARK_DEBT_PAID | 1 |
| MARK_DEBT_PAID → RECORD_EXPENSE | 1 |
| MARK_DISPATCHED → UNKNOWN | 2 |
| PAUSE_REMINDER → UNKNOWN | 2 |
| RECORD_COST_UPDATE → EDIT_PRODUCT | 2 |
| RECORD_COST_UPDATE → RECORD_COST_UPDATE | 9 |
| RECORD_CREDIT_SALE → UNKNOWN | 2 |
| RECORD_EXPENSE → RECORD_EXPENSE | 11 |
| RECORD_SALE → RECORD_SALE | 13 |
| RECORD_SUPPLIER_PURCHASE → UNKNOWN | 2 |
| SEND_FLYER → UNKNOWN | 2 |
| SET_DELIVERY_FEE → UNKNOWN | 2 |
| SET_FLOOR_PRICE → SET_FLOOR_PRICE | 2 |
| SET_TARGET_MARGIN → UNKNOWN | 2 |
| STOCK_QUERY → STOCK_QUERY | 10 |
| STOCK_QUERY → UNKNOWN | 1 |
| UNKNOWN → UNKNOWN | 4 |

Every failed ID remains in the golden set and is therefore included automatically in the next regression run. Add a new paraphrase only after label review; do not duplicate an existing message or change a correct label to match model output.

## Per-message results

| ID | Language | Expected intent | Predicted intent | Confidence | Source | Expected entities matched | Confirmation branch |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| EN-001 | English | LIST_PRODUCT | LIST_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-002 | English | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-003 | English | RECORD_CREDIT_SALE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-004 | English | MARK_DEBT_PAID | RECORD_EXPENSE | 0.94 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-005 | English | RECORD_SUPPLIER_PURCHASE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-006 | English | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-007 | English | RECORD_COST_UPDATE | EDIT_PRODUCT | 0.91 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-008 | English | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-009 | English | STOCK_QUERY | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-010 | English | DEBT_QUERY | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-011 | English | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.91 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-012 | English | CUSTOMER_HISTORY | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-013 | English | EDIT_PRODUCT | EDIT_PRODUCT | 0.91 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-014 | English | ADD_STOCK | ADD_STOCK | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-015 | English | HIDE_PRODUCT | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-016 | English | SET_FLOOR_PRICE | SET_FLOOR_PRICE | 0.92 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-017 | English | SET_TARGET_MARGIN | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-018 | English | SET_DELIVERY_FEE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-019 | English | MARK_DISPATCHED | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-020 | English | PAUSE_REMINDER | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-021 | English | SEND_FLYER | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-022 | English | DASHBOARD_LINK | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-023 | English | APPROVE_PRICE_CHANGE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-024 | English | CONFIRM | CONFIRM | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-025 | English | DENY | DENY | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-026 | English | CANCEL | CANCEL | 0.95 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-027 | English | HELP | HELP | 0.90 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-028 | English | UNKNOWN | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-029 | English | LIST_PRODUCT | LIST_PRODUCT | 0.93 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-030 | English | EDIT_PRODUCT | EDIT_PRODUCT | 0.91 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-031 | English | ADD_STOCK | ADD_STOCK | 0.92 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-032 | English | CONFIRM | CONFIRM | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-033 | English | DENY | DENY | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-034 | English | UNKNOWN | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-035 | English | LIST_PRODUCT | LIST_PRODUCT | 0.93 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-036 | English | ADD_STOCK | ADD_STOCK | 0.92 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-BUY-001 | English | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-002 | English | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-003 | English | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-004 | English | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-005 | English | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-006 | English | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-007 | English | BUYER_OFFER | BUYER_OFFER | 0.78 | rule-based | Yes | CLARIFY_THEN_CONFIRM |
| EN-BUY-008 | English | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-009 | English | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-010 | English | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-011 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.40 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-BUY-012 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-BUY-013 | English | BUYER_OFFER | BUYER_OFFER | 0.90 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-014 | English | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-015 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.40 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-BUY-016 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.40 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-BUY-017 | English | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-018 | English | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-001 | English | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-002 | English | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-003 | English | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-004 | English | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-005 | English | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-006 | English | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-007 | English | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-008 | English | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-009 | English | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-010 | English | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-011 | English | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-012 | English | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-013 | English | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-014 | English | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-015 | English | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-016 | English | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-017 | English | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-018 | English | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-019 | English | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-020 | English | CONFIRM | CONFIRM | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-021 | English | CONFIRM | CONFIRM | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-050 | English | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-051 | English | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-052 | English | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-053 | English | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-054 | English | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-055 | English | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-056 | English | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-057 | English | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-058 | English | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-059 | English | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-060 | English | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-061 | English | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-062 | English | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-063 | English | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-064 | English | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-065 | English | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-066 | English | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-067 | English | DENY | DENY | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-KNOW-068 | English | CONFIRM | CONFIRM | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-001 | Nigerian Pidgin | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-002 | Nigerian Pidgin | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-003 | Nigerian Pidgin | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.90 | rule-based | No | READ_BACK_AND_CONFIRM |
| PG-004 | Nigerian Pidgin | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-005 | Nigerian Pidgin | SET_FLOOR_PRICE | SET_FLOOR_PRICE | 0.92 | rule-based | No | READ_BACK_AND_CONFIRM |
| PG-006 | Nigerian Pidgin | RECORD_CREDIT_SALE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-007 | Nigerian Pidgin | RECORD_SUPPLIER_PURCHASE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-008 | Nigerian Pidgin | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | No | READ_BACK_AND_CONFIRM |
| PG-009 | Nigerian Pidgin | RECORD_COST_UPDATE | EDIT_PRODUCT | 0.91 | rule-based | No | READ_BACK_AND_CONFIRM |
| PG-010 | Nigerian Pidgin | DEBT_QUERY | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-011 | Nigerian Pidgin | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.91 | rule-based | No | READ_BACK_AND_CONFIRM |
| PG-012 | Nigerian Pidgin | CUSTOMER_HISTORY | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-013 | Nigerian Pidgin | HIDE_PRODUCT | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-014 | Nigerian Pidgin | SET_TARGET_MARGIN | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-015 | Nigerian Pidgin | SET_DELIVERY_FEE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-016 | Nigerian Pidgin | MARK_DISPATCHED | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-017 | Nigerian Pidgin | PAUSE_REMINDER | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-018 | Nigerian Pidgin | SEND_FLYER | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-019 | Nigerian Pidgin | DASHBOARD_LINK | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-020 | Nigerian Pidgin | APPROVE_PRICE_CHANGE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-021 | Nigerian Pidgin | CANCEL | CANCEL | 0.95 | rule-based | No | READ_BACK_AND_CONFIRM |
| PG-022 | Nigerian Pidgin | HELP | HELP | 0.90 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-023 | Nigerian Pidgin | UNKNOWN | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-024 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.91 | rule-based | No | READ_BACK_AND_CONFIRM |
| PG-025 | Nigerian Pidgin | LIST_PRODUCT | LIST_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-026 | Nigerian Pidgin | CONFIRM | CONFIRM | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-027 | Nigerian Pidgin | DENY | DENY | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-028 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.91 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-029 | Nigerian Pidgin | ADD_STOCK | ADD_STOCK | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-030 | Nigerian Pidgin | LIST_PRODUCT | LIST_PRODUCT | 0.93 | rule-based | No | READ_BACK_AND_CONFIRM |
| PG-031 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.91 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-032 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.91 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-033 | Nigerian Pidgin | ADD_STOCK | ADD_STOCK | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-034 | Nigerian Pidgin | ADD_STOCK | ADD_STOCK | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-035 | Nigerian Pidgin | DENY | DENY | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-036 | Nigerian Pidgin | CONFIRM | CONFIRM | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-001 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-002 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-003 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-004 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-005 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-006 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-007 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | 0.78 | rule-based | Yes | CLARIFY_THEN_CONFIRM |
| PG-BUY-008 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-009 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-010 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-011 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.40 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-BUY-012 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-BUY-013 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | 0.90 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-014 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-015 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.40 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-BUY-016 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.40 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-BUY-017 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-018 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-001 | Nigerian Pidgin | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-002 | Nigerian Pidgin | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-003 | Nigerian Pidgin | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-004 | Nigerian Pidgin | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-005 | Nigerian Pidgin | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-006 | Nigerian Pidgin | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-007 | Nigerian Pidgin | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-008 | Nigerian Pidgin | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-009 | Nigerian Pidgin | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-010 | Nigerian Pidgin | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-011 | Nigerian Pidgin | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-012 | Nigerian Pidgin | UNKNOWN | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-KNOW-013 | Nigerian Pidgin | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-014 | Nigerian Pidgin | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-015 | Nigerian Pidgin | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-016 | Nigerian Pidgin | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-KNOW-017 | Nigerian Pidgin | STOCK_QUERY | STOCK_QUERY | 0.78 | rule-based | Yes | CLARIFY_THEN_CONFIRM |
| PG-KNOW-018 | Nigerian Pidgin | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
