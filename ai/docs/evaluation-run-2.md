# Evaluation run 2

**Date:** 2026-10-23T15:16:18.223Z
**Mode:** provider
**Configured instruction model:** openai/gpt-oss-20b
**Configured fallback model:** openai/gpt-oss-120b
**Examples:** 72
**Prediction sources:** provider 62; deterministic rule route 10; provider-error fallback 0
**Provider tokens:** 50339

## Results

| Metric | Result | PRD target |
| --- | ---: | ---: |
| Intent accuracy overall | 100.0% | >90% |
| Intent accuracy English | 100.0% | — |
| Intent accuracy Pidgin | 100.0% | >80% |
| Day 3–4 entity F1 | 95.7% | Report result |
| LIST flow golden-set task success | 100.0% | Day 4 checkpoint |
| Day 3–4 end-to-end task success | 88.0% | Report result |

## Entity precision, recall and F1

| Entity | Precision | Recall | F1 |
| --- | ---: | ---: | ---: |
| product_name | 88.2% | 88.2% | 88.2% |
| selling_price_ngn | 100.0% | 100.0% | 100.0% |
| cost_price_ngn | 100.0% | 100.0% | 100.0% |
| quantity | 100.0% | 100.0% | 100.0% |
| field | 100.0% | 100.0% | 100.0% |
| new_value | 100.0% | 100.0% | 100.0% |

## Comparison with run 1

| Metric | Run 1 | Run 2 | Change |
| --- | ---: | ---: | ---: |
| Intent accuracy overall | 98.5% | 100.0% | 1.5% |
| Intent accuracy English | 97.2% | 100.0% | 2.8% |
| Intent accuracy Pidgin | 100.0% | 100.0% | 0.0% |
| Entity F1 | 94.5% | 95.7% | 1.2% |
| End-to-end task success | 84.2% | 88.0% | 3.8% |

Run 2 changes: six structurally validated labels were added for EDIT_PRODUCT, ADD_STOCK, DENY and CONFIRM; their native-speaker gate was approved on 2026-10-23 (Africa/Lagos). Editor extraction, correction handling, validation, interruptions, fallback rules and the complete LIST orchestration were hardened.

## Latency and voice evidence

- Provider text-classification p95: 1869 ms (NFR target: under 5,000 ms for 95% of text replies).
- Observed primary instruction-model peak: 18484 tokens in a rolling 60-second window.
- Observed provider fallback-model usage: 0 requests and 0 tokens; rule-based fallback handled provider failures.
- The observed primary peak is above the documented 8,000-token limit. No 429
  occurred, but this triggered the AI Track alert and the default harness pacing
  was increased to nine seconds between cases for future runs.
- A generated 30.0065-second test note transcribed in 1,604 ms (NFR target:
  under 10,000 ms).
- The labelled voice smoke sample transcribed exactly (`n=1`). This confirms the
  path but is not a statistically sufficient voice-transcription accuracy
  benchmark; a larger labelled set is still required to substantiate >85%.

## Failure analysis

| ID | Text | Expected intent | Predicted intent | Expected entities | Predicted entities | Confidence | Category |
| --- | --- | --- | --- | --- | --- | ---: | --- |
| EN-002 | I sold 2 Ankara bags for 18,000 naira each today. | RECORD_SALE | RECORD_SALE | `{"product_name":"Ankara bags","quantity":2,"unit_price_ngn":18000,"sale_date_text":"today"}` | `{"product_name":"Ankara bag","quantity":2,"selling_price_ngn":18000}` | 0.95 | entity missing or incorrectly normalised |
| EN-003 | Give Chinedu one standing fan on credit for ₦45,000; he will pay next week. | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | `{"customer_name":"Chinedu","product_name":"standing fan","quantity":1,"total_amount_ngn":45000,"due_date_text":"next week"}` | `{"product_name":"standing fan","quantity":1,"selling_price_ngn":45000,"customer_name":"Chinedu"}` | 0.95 | entity missing or incorrectly normalised |
| EN-004 | Ngozi has paid the 25k she owed me. | MARK_DEBT_PAID | MARK_DEBT_PAID | `{"customer_name":"Ngozi","amount_paid_ngn":25000}` | `{"customer_name":"Ngozi","amount":25000}` | 0.95 | entity missing or incorrectly normalised |
| EN-005 | I bought 20 cartons of noodles from Mama T for 96,000 naira. | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | `{"supplier_name":"Mama T","product_name":"cartons of noodles","quantity":20,"total_cost_ngn":96000}` | `{"product_name":"noodles","quantity":20,"supplier_name":"Mama T","total_cost":96000}` | 0.95 | entity missing or incorrectly normalised |
| EN-006 | I paid 5k for delivery this morning. | RECORD_EXPENSE | RECORD_EXPENSE | `{"expense_type":"delivery","amount_ngn":5000,"expense_date_text":"this morning"}` | `{"amount":"5k","description":"delivery"}` | 0.90 | entity missing or incorrectly normalised |
| EN-008 | How did business go today? | DAILY_REPORT | DAILY_REPORT | `{"report_period":"today"}` | `{}` | 0.95 | entity missing or incorrectly normalised |
| EN-017 | Set my target margin to 25 percent. | SET_TARGET_MARGIN | SET_TARGET_MARGIN | `{"target_margin_percent":25}` | `{"target_margin":25}` | 0.99 | entity missing or incorrectly normalised |
| EN-020 | Pause the reminder for Blessing until Friday. | PAUSE_REMINDER | PAUSE_REMINDER | `{"customer_name":"Blessing","resume_date_text":"Friday"}` | `{"customer_name":"Blessing","date":"Friday"}` | 0.95 | entity missing or incorrectly normalised |
| EN-021 | Send the new-arrivals flyer to my customers. | SEND_FLYER | SEND_FLYER | `{"flyer_name":"new arrivals","audience":"customers"}` | `{}` | 0.90 | entity missing or incorrectly normalised |
| EN-026 | Cancel what I was doing. | CANCEL | CANCEL | `{"target":"pending_action"}` | `{}` | 0.95 | entity missing or incorrectly normalised |
| EN-031 | I received 10 more packs of the small hair cream; add them to stock. | ADD_STOCK | ADD_STOCK | `{"product_name":"small hair cream","quantity":10,"unit":"packs"}` | `{"product_name":"small hair cream","quantity":10}` | 0.95 | entity missing or incorrectly normalised |
| EN-036 | Add five more of that one. | ADD_STOCK | ADD_STOCK | `{"product_name":"that one","quantity":5}` | `{"product_name":"","quantity":5}` | 0.80 | entity missing or incorrectly normalised |
| PG-001 | I don sell two Ankara bags for 18k each. | RECORD_SALE | RECORD_SALE | `{"product_name":"Ankara bags","quantity":2,"unit_price_ngn":18000}` | `{"product_name":"Ankara bags","quantity":2,"selling_price_ngn":18000}` | 0.95 | entity missing or incorrectly normalised |
| PG-002 | How market be today? | DAILY_REPORT | DAILY_REPORT | `{"report_period":"today"}` | `{}` | 0.90 | entity missing or incorrectly normalised |
| PG-003 | Ngozi don pay the 25k wey she owe me. | MARK_DEBT_PAID | MARK_DEBT_PAID | `{"customer_name":"Ngozi","amount_paid_ngn":25000}` | `{"customer_name":"Ngozi","amount":25000}` | 1.00 | entity missing or incorrectly normalised |
| PG-006 | Give Chinedu one standing fan on credit, e go pay next week. | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | `{"customer_name":"Chinedu","product_name":"standing fan","quantity":1,"due_date_text":"next week"}` | `{"product_name":"standing fan","quantity":1,"customer_name":"Chinedu","payment_terms":"next week"}` | 0.99 | entity missing or incorrectly normalised |
| PG-007 | I buy 20 cartons of noodles from Mama T for 96k. | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | `{"supplier_name":"Mama T","product_name":"cartons of noodles","quantity":20,"total_cost_ngn":96000}` | `{"product_name":"noodles","quantity":20,"supplier_name":"Mama T","cost_price_ngn":96000}` | 1.00 | entity missing or incorrectly normalised |
| PG-008 | I pay 5k for delivery this morning. | RECORD_EXPENSE | RECORD_EXPENSE | `{"expense_type":"delivery","amount_ngn":5000,"expense_date_text":"this morning"}` | `{"amount":5000}` | 0.90 | entity missing or incorrectly normalised |
| PG-014 | Make my target margin be 25 percent. | SET_TARGET_MARGIN | SET_TARGET_MARGIN | `{"target_margin_percent":25}` | `{"target_margin":25}` | 1.00 | entity missing or incorrectly normalised |
| PG-017 | Pause Blessing reminder till Friday. | PAUSE_REMINDER | PAUSE_REMINDER | `{"customer_name":"Blessing","resume_date_text":"Friday"}` | `{"reminder_name":"Blessing","until":"Friday"}` | 0.95 | entity missing or incorrectly normalised |
| PG-018 | Send the new-arrivals flyer give my customers. | SEND_FLYER | SEND_FLYER | `{"flyer_name":"new arrivals","audience":"customers"}` | `{"flyer_type":"new-arrivals","target":"customers"}` | 0.95 | entity missing or incorrectly normalised |
| PG-021 | Cancel wetin I dey do. | CANCEL | CANCEL | `{"target":"pending_action"}` | `{}` | 0.95 | entity missing or incorrectly normalised |
| PG-024 | That black one, update am to 40k. | EDIT_PRODUCT | EDIT_PRODUCT | `{"product_name":"that black one","field":"selling_price","new_value":40000}` | `{"product_name":"black one","field":"selling_price","new_value":40000}` | 0.90 | entity missing or incorrectly normalised |

## Confusion matrix (observed pairs)

| Expected → predicted | Count |
| --- | ---: |
| ADD_STOCK → ADD_STOCK | 6 |
| APPROVE_PRICE_CHANGE → APPROVE_PRICE_CHANGE | 2 |
| CANCEL → CANCEL | 2 |
| CONFIRM → CONFIRM | 4 |
| CUSTOMER_HISTORY → CUSTOMER_HISTORY | 2 |
| CUSTOMER_QUERY → CUSTOMER_QUERY | 2 |
| DAILY_REPORT → DAILY_REPORT | 2 |
| DASHBOARD_LINK → DASHBOARD_LINK | 2 |
| DEBT_QUERY → DEBT_QUERY | 2 |
| DENY → DENY | 4 |
| EDIT_PRODUCT → EDIT_PRODUCT | 6 |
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
| EN-002 | English | RECORD_SALE | RECORD_SALE | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-003 | English | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-004 | English | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-005 | English | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-006 | English | RECORD_EXPENSE | RECORD_EXPENSE | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
| EN-007 | English | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-008 | English | DAILY_REPORT | DAILY_REPORT | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-009 | English | STOCK_QUERY | STOCK_QUERY | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-010 | English | DEBT_QUERY | DEBT_QUERY | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-011 | English | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-012 | English | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-013 | English | EDIT_PRODUCT | EDIT_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-014 | English | ADD_STOCK | ADD_STOCK | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-015 | English | HIDE_PRODUCT | HIDE_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-016 | English | SET_FLOOR_PRICE | SET_FLOOR_PRICE | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-017 | English | SET_TARGET_MARGIN | SET_TARGET_MARGIN | 0.99 | provider | No | READ_BACK_AND_CONFIRM |
| EN-018 | English | SET_DELIVERY_FEE | SET_DELIVERY_FEE | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-019 | English | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-020 | English | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-021 | English | SEND_FLYER | SEND_FLYER | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
| EN-022 | English | DASHBOARD_LINK | DASHBOARD_LINK | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-023 | English | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-024 | English | CONFIRM | CONFIRM | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| EN-025 | English | DENY | DENY | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| EN-026 | English | CANCEL | CANCEL | 0.95 | rule-based-deterministic | No | READ_BACK_AND_CONFIRM |
| EN-027 | English | HELP | HELP | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-028 | English | UNKNOWN | UNKNOWN | 0.49 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-029 | English | LIST_PRODUCT | LIST_PRODUCT | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-030 | English | EDIT_PRODUCT | EDIT_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-031 | English | ADD_STOCK | ADD_STOCK | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| EN-032 | English | CONFIRM | CONFIRM | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| EN-033 | English | DENY | DENY | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| EN-034 | English | UNKNOWN | UNKNOWN | 0.49 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-035 | English | LIST_PRODUCT | LIST_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| EN-036 | English | ADD_STOCK | ADD_STOCK | 0.80 | provider | No | CLARIFY_THEN_CONFIRM |
| PG-001 | Nigerian Pidgin | RECORD_SALE | RECORD_SALE | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| PG-002 | Nigerian Pidgin | DAILY_REPORT | DAILY_REPORT | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
| PG-003 | Nigerian Pidgin | MARK_DEBT_PAID | MARK_DEBT_PAID | 1.00 | provider | No | READ_BACK_AND_CONFIRM |
| PG-004 | Nigerian Pidgin | STOCK_QUERY | STOCK_QUERY | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-005 | Nigerian Pidgin | SET_FLOOR_PRICE | SET_FLOOR_PRICE | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-006 | Nigerian Pidgin | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.99 | provider | No | READ_BACK_AND_CONFIRM |
| PG-007 | Nigerian Pidgin | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 1.00 | provider | No | READ_BACK_AND_CONFIRM |
| PG-008 | Nigerian Pidgin | RECORD_EXPENSE | RECORD_EXPENSE | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
| PG-009 | Nigerian Pidgin | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-010 | Nigerian Pidgin | DEBT_QUERY | DEBT_QUERY | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-011 | Nigerian Pidgin | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.99 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-012 | Nigerian Pidgin | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-013 | Nigerian Pidgin | HIDE_PRODUCT | HIDE_PRODUCT | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-014 | Nigerian Pidgin | SET_TARGET_MARGIN | SET_TARGET_MARGIN | 1.00 | provider | No | READ_BACK_AND_CONFIRM |
| PG-015 | Nigerian Pidgin | SET_DELIVERY_FEE | SET_DELIVERY_FEE | 0.99 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-016 | Nigerian Pidgin | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-017 | Nigerian Pidgin | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| PG-018 | Nigerian Pidgin | SEND_FLYER | SEND_FLYER | 0.95 | provider | No | READ_BACK_AND_CONFIRM |
| PG-019 | Nigerian Pidgin | DASHBOARD_LINK | DASHBOARD_LINK | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-020 | Nigerian Pidgin | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-021 | Nigerian Pidgin | CANCEL | CANCEL | 0.95 | rule-based-deterministic | No | READ_BACK_AND_CONFIRM |
| PG-022 | Nigerian Pidgin | HELP | HELP | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-023 | Nigerian Pidgin | UNKNOWN | UNKNOWN | 0.49 | provider | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-024 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.90 | provider | No | READ_BACK_AND_CONFIRM |
| PG-025 | Nigerian Pidgin | LIST_PRODUCT | LIST_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-026 | Nigerian Pidgin | CONFIRM | CONFIRM | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| PG-027 | Nigerian Pidgin | DENY | DENY | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| PG-028 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-029 | Nigerian Pidgin | ADD_STOCK | ADD_STOCK | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-030 | Nigerian Pidgin | LIST_PRODUCT | LIST_PRODUCT | 1.00 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-031 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.95 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-032 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-033 | Nigerian Pidgin | ADD_STOCK | ADD_STOCK | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-034 | Nigerian Pidgin | ADD_STOCK | ADD_STOCK | 0.90 | provider | Yes | READ_BACK_AND_CONFIRM |
| PG-035 | Nigerian Pidgin | DENY | DENY | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
| PG-036 | Nigerian Pidgin | CONFIRM | CONFIRM | 0.96 | rule-based-deterministic | Yes | READ_BACK_AND_CONFIRM |
