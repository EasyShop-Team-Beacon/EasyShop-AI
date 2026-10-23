# Evaluation run 3

**Date:** 2026-10-23T23:10:55.008Z
**Mode:** provider
**Configured instruction model:** openai/gpt-oss-20b
**Configured fallback model:** openai/gpt-oss-120b
**Examples:** 108
**Prediction sources:** provider 70; deterministic seller route 10; buyer rule-first route 28; provider fallback 0
**Provider tokens:** 59535

## Results

| Metric | Result | PRD target |
| --- | ---: | ---: |
| Intent accuracy overall | 98.1% | >90% |
| Intent accuracy English | 100.0% | — |
| Intent accuracy Pidgin | 96.3% | >80% |
| Priority + buyer-offer entity F1 | 94.7% | Report result |
| LIST flow golden-set task success | 100.0% | Day 4 checkpoint |
| Day 3–4 end-to-end task success | 90.7% | Report result |
| BUYER_OFFER accuracy | 100.0% | Report result |
| BUYER_ACCEPT accuracy | 100.0% | Report result |
| BUYER_UNKNOWN accuracy | 87.5% | Report result |
| Buyer offer amount accuracy | 100.0% | Report result |
| SELL AI-half end-to-end success | 97.2% | 100% worked cases |

## Entity precision, recall and F1

| Entity | Precision | Recall | F1 |
| --- | ---: | ---: | ---: |
| product_name | 88.2% | 88.2% | 88.2% |
| selling_price_ngn | 100.0% | 100.0% | 100.0% |
| cost_price_ngn | 83.3% | 100.0% | 90.9% |
| quantity | 100.0% | 100.0% | 100.0% |
| field | 100.0% | 83.3% | 90.9% |
| new_value | 100.0% | 83.3% | 90.9% |
| amount_ngn | 100.0% | 100.0% | 100.0% |

## Comparison with run 2

| Metric | Run 2 | Run 3 | Change |
| --- | ---: | ---: | ---: |
| Intent accuracy overall | 100.0% | 98.1% | -1.9% |
| Intent accuracy English | 100.0% | 100.0% | 0.0% |
| Intent accuracy Pidgin | 100.0% | 96.3% | -3.7% |
| Entity F1 | 95.7% | 94.7% | -1.0% |
| End-to-end task success | 88.0% | 90.7% | 2.7% |

Run 3 changes: buyer ranges, conditional offers, refusals, questions, added acceptance forms, floor/counter boundaries, 12 reviewed-candidate buyer rows, floor security, and the five PRD 17.8 worked cases were added.

## Latency and voice evidence

- Provider text-classification p95: 1489 ms (NFR target: under 5,000 ms for 95% of text replies).
- Observed primary instruction-model peak: 5848 tokens in a rolling 60-second window.
- Observed provider fallback-model usage: 0 requests and 0 tokens; rule-based fallback handled 0 provider failures.
- Voice evidence: the labelled smoke sample was exact and the 30-second latency test passed, but one labelled sample is insufficient to substantiate the >85% transcription-accuracy target.

## Failure analysis

| ID | Text | Expected intent | Predicted intent | Expected entities | Predicted entities | Confidence | Category |
| --- | --- | --- | --- | --- | --- | ---: | --- |
| EN-002 | I sold 2 Ankara bags for 18,000 naira each today. | RECORD_SALE | RECORD_SALE | `{"product_name":"Ankara bags","quantity":2,"unit_price_ngn":18000,"sale_date_text":"today"}` | `{"product_name":"Ankara bags","selling_price_ngn":18000,"quantity":2}` | 1.00 | entity missing or incorrectly normalised |
| EN-003 | Give Chinedu one standing fan on credit for ₦45,000; he will pay next week. | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | `{"customer_name":"Chinedu","product_name":"standing fan","quantity":1,"total_amount_ngn":45000,"due_date_text":"next week"}` | `{"product_name":"standing fan","quantity":1,"selling_price_ngn":45000,"customer_name":"Chinedu","payment_terms":"next week"}` | 0.95 | entity missing or incorrectly normalised |
| EN-005 | I bought 20 cartons of noodles from Mama T for 96,000 naira. | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | `{"supplier_name":"Mama T","product_name":"cartons of noodles","quantity":20,"total_cost_ngn":96000}` | `{"product_name":"noodles","quantity":20,"supplier_name":"Mama T","cost_price_ngn":96000}` | 0.95 | entity missing or incorrectly normalised |
| EN-006 | I paid 5k for delivery this morning. | RECORD_EXPENSE | RECORD_EXPENSE | `{"expense_type":"delivery","amount_ngn":5000,"expense_date_text":"this morning"}` | `{"amount_ngn":5000,"description":"delivery"}` | 0.90 | entity missing or incorrectly normalised |
| EN-008 | How did business go today? | DAILY_REPORT | DAILY_REPORT | `{"report_period":"today"}` | `{}` | 0.95 | entity missing or incorrectly normalised |
| EN-016 | Set the lowest price for the heels to 32k. | SET_FLOOR_PRICE | SET_FLOOR_PRICE | `{"product_name":"heels","floor_price_ngn":32000}` | `{"product_name":"heels","floor_price_ngn":32000,"negotiation_enabled":true,"max_counter_offers":2}` | 0.95 | unexpected extra entity |
| EN-020 | Pause the reminder for Blessing until Friday. | PAUSE_REMINDER | PAUSE_REMINDER | `{"customer_name":"Blessing","resume_date_text":"Friday"}` | `{"customer_name":"Blessing","date":"Friday"}` | 0.95 | entity missing or incorrectly normalised |
| EN-021 | Send the new-arrivals flyer to my customers. | SEND_FLYER | SEND_FLYER | `{"flyer_name":"new arrivals","audience":"customers"}` | `{"flyer_type":"new-arrivals"}` | 1.00 | entity missing or incorrectly normalised |
| EN-026 | Cancel what I was doing. | CANCEL | CANCEL | `{"target":"pending_action"}` | `{}` | 0.95 | entity missing or incorrectly normalised |
| EN-031 | I received 10 more packs of the small hair cream; add them to stock. | ADD_STOCK | ADD_STOCK | `{"product_name":"small hair cream","quantity":10,"unit":"packs"}` | `{"product_name":"small hair cream","quantity":10}` | 0.99 | entity missing or incorrectly normalised |
| EN-036 | Add five more of that one. | ADD_STOCK | ADD_STOCK | `{"product_name":"that one","quantity":5}` | `{"product_name":null,"quantity":5}` | 0.90 | entity missing or incorrectly normalised |
| PG-001 | I don sell two Ankara bags for 18k each. | RECORD_SALE | RECORD_SALE | `{"product_name":"Ankara bags","quantity":2,"unit_price_ngn":18000}` | `{"product_name":"Ankara bag","quantity":2,"selling_price_ngn":18000}` | 1.00 | entity missing or incorrectly normalised |
| PG-002 | How market be today? | DAILY_REPORT | DAILY_REPORT | `{"report_period":"today"}` | `{}` | 0.90 | entity missing or incorrectly normalised |
| PG-003 | Ngozi don pay the 25k wey she owe me. | MARK_DEBT_PAID | MARK_DEBT_PAID | `{"customer_name":"Ngozi","amount_paid_ngn":25000}` | `{"customer_name":"Ngozi"}` | 0.95 | entity missing or incorrectly normalised |
| PG-005 | Lowest price for the heels na 32k. | SET_FLOOR_PRICE | SET_FLOOR_PRICE | `{"product_name":"heels","floor_price_ngn":32000}` | `{"product_name":"heels","floor_price_ngn":32000,"negotiation_enabled":true,"max_counter_offers":2}` | 0.95 | unexpected extra entity |
| PG-006 | Give Chinedu one standing fan on credit, e go pay next week. | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | `{"customer_name":"Chinedu","product_name":"standing fan","quantity":1,"due_date_text":"next week"}` | `{"customer_name":"Chinedu","product_name":"standing fan","quantity":1}` | 0.95 | entity missing or incorrectly normalised |
| PG-007 | I buy 20 cartons of noodles from Mama T for 96k. | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | `{"supplier_name":"Mama T","product_name":"cartons of noodles","quantity":20,"total_cost_ngn":96000}` | `{"product_name":"noodles","quantity":20,"supplier_name":"Mama T","cost_price_ngn":96000}` | 0.95 | entity missing or incorrectly normalised |
| PG-008 | I pay 5k for delivery this morning. | RECORD_EXPENSE | RECORD_EXPENSE | `{"expense_type":"delivery","amount_ngn":5000,"expense_date_text":"this morning"}` | `{"amount_ngn":5000,"description":"delivery"}` | 0.90 | entity missing or incorrectly normalised |
| PG-014 | Make my target margin be 25 percent. | SET_TARGET_MARGIN | SET_TARGET_MARGIN | `{"target_margin_percent":25}` | `{"target_margin":25}` | 0.99 | entity missing or incorrectly normalised |
| PG-017 | Pause Blessing reminder till Friday. | PAUSE_REMINDER | PAUSE_REMINDER | `{"customer_name":"Blessing","resume_date_text":"Friday"}` | `{"reminder_name":"Blessing","pause_until":"Friday"}` | 0.95 | entity missing or incorrectly normalised |
| PG-018 | Send the new-arrivals flyer give my customers. | SEND_FLYER | SEND_FLYER | `{"flyer_name":"new arrivals","audience":"customers"}` | `{}` | 0.90 | entity missing or incorrectly normalised |
| PG-021 | Cancel wetin I dey do. | CANCEL | CANCEL | `{"target":"pending_action"}` | `{}` | 0.95 | entity missing or incorrectly normalised |
| PG-024 | That black one, update am to 40k. | EDIT_PRODUCT | EDIT_PRODUCT | `{"product_name":"that black one","field":"selling_price","new_value":40000}` | `{"product_name":"black one","field":"selling_price","new_value":40000}` | 0.90 | entity missing or incorrectly normalised |
| PG-031 | Abeg change the cost price of the blue slippers to 8k. | EDIT_PRODUCT | RECORD_COST_UPDATE | `{"product_name":"blue slippers","field":"cost_price","new_value":8000}` | `{"product_name":"blue slippers","cost_price_ngn":8000}` | 1.00 | intent misclassification |
| PG-BUY-015 | 30k? Never o | BUYER_UNKNOWN | BUYER_OFFER | `{}` | `{"amount_ngn":30000}` | 0.90 | intent misclassification |

## Confusion matrix (observed pairs)

| Expected → predicted | Count |
| --- | ---: |
| ADD_STOCK → ADD_STOCK | 6 |
| APPROVE_PRICE_CHANGE → APPROVE_PRICE_CHANGE | 2 |
| BUYER_ACCEPT → BUYER_ACCEPT | 10 |
| BUYER_OFFER → BUYER_OFFER | 18 |
| BUYER_UNKNOWN → BUYER_OFFER | 1 |
| BUYER_UNKNOWN → BUYER_UNKNOWN | 7 |
| CANCEL → CANCEL | 2 |
| CONFIRM → CONFIRM | 4 |
| CUSTOMER_HISTORY → CUSTOMER_HISTORY | 2 |
| CUSTOMER_QUERY → CUSTOMER_QUERY | 2 |
| DAILY_REPORT → DAILY_REPORT | 2 |
| DASHBOARD_LINK → DASHBOARD_LINK | 2 |
| DEBT_QUERY → DEBT_QUERY | 2 |
| DENY → DENY | 4 |
| EDIT_PRODUCT → EDIT_PRODUCT | 5 |
| EDIT_PRODUCT → RECORD_COST_UPDATE | 1 |
| HELP → HELP | 2 |
| HIDE_PRODUCT → HIDE_PRODUCT | 2 |
| LIST_PRODUCT → LIST_PRODUCT | 5 |
| MARK_DEBT_PAID → MARK_DEBT_PAID | 2 |
| MARK_DISPATCHED → MARK_DISPATCHED | 2 |
| PAUSE_REMINDER → PAUSE_REMINDER | 2 |
| RECORD_COST_UPDATE → RECORD_COST_UPDATE | 2 |
| RECORD_CREDIT_SALE → RECORD_CREDIT_SALE | 2 |
| RECORD_EXPENSE → RECORD_EXPENSE | 2 |
| RECORD_SALE → RECORD_SALE | 2 |
| RECORD_SUPPLIER_PURCHASE → RECORD_SUPPLIER_PURCHASE | 2 |
| SEND_FLYER → SEND_FLYER | 2 |
| SET_DELIVERY_FEE → SET_DELIVERY_FEE | 2 |
| SET_FLOOR_PRICE → SET_FLOOR_PRICE | 2 |
| SET_TARGET_MARGIN → SET_TARGET_MARGIN | 2 |
| STOCK_QUERY → STOCK_QUERY | 2 |
| UNKNOWN → UNKNOWN | 3 |

Every failed ID remains in the golden set and is therefore included automatically in the next regression run. Add a new paraphrase only after label review; do not duplicate an existing message or change a correct label to match model output.

## Per-message results

| ID | Language | Expected intent | Predicted intent | Confidence | Source | Expected entities matched | Confirmation branch |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| EN-001 | English | LIST_PRODUCT | LIST_PRODUCT | 0.99 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-002 | English | RECORD_SALE | RECORD_SALE | 1.00 | provider | No | READ_BACK_AND_CONFIRM |
| EN-003 | English | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-004 | English | MARK_DEBT_PAID | MARK_DEBT_PAID | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-005 | English | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-006 | English | RECORD_EXPENSE | RECORD_EXPENSE | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
| EN-007 | English | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-008 | English | DAILY_REPORT | DAILY_REPORT | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-009 | English | STOCK_QUERY | STOCK_QUERY | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-010 | English | DEBT_QUERY | DEBT_QUERY | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-011 | English | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-012 | English | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-013 | English | EDIT_PRODUCT | EDIT_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-014 | English | ADD_STOCK | ADD_STOCK | 0.99 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-015 | English | HIDE_PRODUCT | HIDE_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-016 | English | SET_FLOOR_PRICE | SET_FLOOR_PRICE | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-017 | English | SET_TARGET_MARGIN | SET_TARGET_MARGIN | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-018 | English | SET_DELIVERY_FEE | SET_DELIVERY_FEE | 0.99 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-019 | English | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-020 | English | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-021 | English | SEND_FLYER | SEND_FLYER | 1.00 | provider | No | READ_BACK_AND_CONFIRM |
| EN-022 | English | DASHBOARD_LINK | DASHBOARD_LINK | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-023 | English | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-024 | English | CONFIRM | CONFIRM | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| EN-025 | English | DENY | DENY | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| EN-026 | English | CANCEL | CANCEL | 0.95 | rule-based-deterministic | No | READ_BACK_AND_CONFIRM |
| EN-027 | English | HELP | HELP | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-028 | English | UNKNOWN | UNKNOWN | 0.49 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-029 | English | LIST_PRODUCT | LIST_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-030 | English | EDIT_PRODUCT | EDIT_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-031 | English | ADD_STOCK | ADD_STOCK | 0.99 | provider | No | READ_BACK_AND_CONFIRM |
| EN-032 | English | CONFIRM | CONFIRM | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| EN-033 | English | DENY | DENY | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| EN-034 | English | UNKNOWN | UNKNOWN | 0.00 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-035 | English | LIST_PRODUCT | LIST_PRODUCT | 0.99 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-036 | English | ADD_STOCK | ADD_STOCK | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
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
| EN-BUY-011 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.45 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-BUY-012 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.45 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-BUY-013 | English | BUYER_OFFER | BUYER_OFFER | 0.90 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-014 | English | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-015 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.45 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-BUY-016 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.45 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-BUY-017 | English | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-BUY-018 | English | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-001 | Nigerian Pidgin | RECORD_SALE | RECORD_SALE | 1.00 | provider | No | READ_BACK_AND_CONFIRM |
| PG-002 | Nigerian Pidgin | DAILY_REPORT | DAILY_REPORT | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
| PG-003 | Nigerian Pidgin | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| PG-004 | Nigerian Pidgin | STOCK_QUERY | STOCK_QUERY | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-005 | Nigerian Pidgin | SET_FLOOR_PRICE | SET_FLOOR_PRICE | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| PG-006 | Nigerian Pidgin | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| PG-007 | Nigerian Pidgin | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| PG-008 | Nigerian Pidgin | RECORD_EXPENSE | RECORD_EXPENSE | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
| PG-009 | Nigerian Pidgin | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-010 | Nigerian Pidgin | DEBT_QUERY | DEBT_QUERY | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-011 | Nigerian Pidgin | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-012 | Nigerian Pidgin | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-013 | Nigerian Pidgin | HIDE_PRODUCT | HIDE_PRODUCT | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-014 | Nigerian Pidgin | SET_TARGET_MARGIN | SET_TARGET_MARGIN | 0.99 | provider | No | READ_BACK_AND_CONFIRM |
| PG-015 | Nigerian Pidgin | SET_DELIVERY_FEE | SET_DELIVERY_FEE | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-016 | Nigerian Pidgin | MARK_DISPATCHED | MARK_DISPATCHED | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-017 | Nigerian Pidgin | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| PG-018 | Nigerian Pidgin | SEND_FLYER | SEND_FLYER | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
| PG-019 | Nigerian Pidgin | DASHBOARD_LINK | DASHBOARD_LINK | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-020 | Nigerian Pidgin | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-021 | Nigerian Pidgin | CANCEL | CANCEL | 0.95 | rule-based-deterministic | No | READ_BACK_AND_CONFIRM |
| PG-022 | Nigerian Pidgin | HELP | HELP | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-023 | Nigerian Pidgin | UNKNOWN | UNKNOWN | 0.49 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-024 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
| PG-025 | Nigerian Pidgin | LIST_PRODUCT | LIST_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-026 | Nigerian Pidgin | CONFIRM | CONFIRM | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| PG-027 | Nigerian Pidgin | DENY | DENY | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| PG-028 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-029 | Nigerian Pidgin | ADD_STOCK | ADD_STOCK | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-030 | Nigerian Pidgin | LIST_PRODUCT | LIST_PRODUCT | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-031 | Nigerian Pidgin | EDIT_PRODUCT | RECORD_COST_UPDATE | 1.00 | provider | No | READ_BACK_AND_CONFIRM |
| PG-032 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-033 | Nigerian Pidgin | ADD_STOCK | ADD_STOCK | 0.99 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-034 | Nigerian Pidgin | ADD_STOCK | ADD_STOCK | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-035 | Nigerian Pidgin | DENY | DENY | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| PG-036 | Nigerian Pidgin | CONFIRM | CONFIRM | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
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
| PG-BUY-011 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.45 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-BUY-012 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.45 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-BUY-013 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | 0.90 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-014 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-015 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_OFFER | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
| PG-BUY-016 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | 0.45 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-BUY-017 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-BUY-018 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
