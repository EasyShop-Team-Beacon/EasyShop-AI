# Evaluation run 5 final

**Date:** 2026-10-24T02:44:53.503Z
**Mode:** rule-based
**Configured instruction model:** openai/gpt-oss-20b
**Configured fallback model:** openai/gpt-oss-120b
**Examples:** 166
**Prediction sources:** provider 0; deterministic seller route 0; rule-based route 166; provider fallback 0
**Provider tokens:** 0

> Provider status: these figures are the complete deterministic fallback baseline. They verify outage behaviour but are not the PRD live-provider benchmark.

## Live-provider attempt

A fully paced live-provider run was started on 2026-10-24 with a nine-second delay after every provider attempt. It did not complete after more than 40 minutes and was stopped to protect demo quota. The harness writes only complete reports, so no partial predictions, request count, token total, or accuracy figure has been presented as final evidence. The live-provider benchmark remains blocked; the Groq console is authoritative for current quota/reset state.

## Results

| Metric | Result | PRD target |
| --- | ---: | ---: |
| Intent accuracy overall | 88.6% | >90% |
| Intent accuracy English | 89.4% | — |
| Intent accuracy Pidgin | 87.5% | >80% |
| Priority + buyer-offer entity F1 | 100.0% | Report result |
| LIST flow golden-set task success | 100.0% | Day 4 checkpoint |
| Day 3–4 end-to-end task success | 100.0% | Report result |
| BUYER_OFFER accuracy | 100.0% | Report result |
| BUYER_ACCEPT accuracy | 100.0% | Report result |
| BUYER_UNKNOWN accuracy | 100.0% | Report result |
| Buyer offer amount accuracy | 100.0% | Report result |
| SELL AI-half end-to-end success | 100.0% | 100% worked cases |
| KNOW entity F1 | 100.0% | Report result |
| KNOW AI-half end-to-end success | 100.0% | 100% worked cases |
| Tier 1 intent accuracy | 100.0% | >90% |
| Tier 1 entity F1 | 100.0% | Report result |
| Tier 1 AI-half end-to-end success | 100.0% | 100% milestone |
| DAILY_REPORT classification accuracy | 100.0% | 100% worked cases |
| APPROVE_PRICE_CHANGE classification accuracy | 100.0% | 100% worked cases |

## Entity precision, recall and F1

| Entity | Precision | Recall | F1 |
| --- | ---: | ---: | ---: |
| product_name | 100.0% | 100.0% | 100.0% |
| selling_price_ngn | 100.0% | 100.0% | 100.0% |
| cost_price_ngn | 100.0% | 100.0% | 100.0% |
| quantity | 100.0% | 100.0% | 100.0% |
| field | 100.0% | 100.0% | 100.0% |
| new_value | 100.0% | 100.0% | 100.0% |
| floor_price_ngn | 0.0% | 0.0% | 0.0% |
| target_margin_percent | 0.0% | 0.0% | 0.0% |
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

## Comparison with run 4

| Metric | Run 4 | Run 5 | Change |
| --- | ---: | ---: | ---: |
| Intent accuracy overall | 83.1% | 88.6% | 5.5% |
| Intent accuracy English | 84.0% | 89.4% | 5.4% |
| Intent accuracy Pidgin | 81.9% | 87.5% | 5.6% |
| Entity F1 | 92.4% | 100.0% | 7.6% |
| End-to-end task success | 87.2% | 100.0% | 12.8% |

Run 5 changes: in-flight deduplication, per-seller serialisation, pending-flow isolation, Tier 1 hide/target-margin completion, and three LIST → SELL → KNOW simulator runs were added.

## Latency and voice evidence

- Provider text-classification p95: not measured in rule-only mode (NFR target: under 5,000 ms for 95% of text replies).
- Observed primary instruction-model peak: 0 tokens in a rolling 60-second window.
- Observed provider fallback-model usage: 0 requests and 0 tokens; rule-based fallback handled 0 provider failures.
- Voice evidence: the reviewed seven-note EN/PG/mixed set achieved 4/7 raw transcription success (57.1%), below the >85% target. Normalization recovered the complete pipeline to 6/7 (85.7%), but that is reported separately and is not counted as raw transcription accuracy. Final-set p95 transcription latency was 1,049 ms.

## Failure analysis

| ID | Text | Expected intent | Predicted intent | Expected entities | Predicted entities | Confidence | Category |
| --- | --- | --- | --- | --- | --- | ---: | --- |
| EN-003 | Give Chinedu one standing fan on credit for ₦45,000; he will pay next week. | RECORD_CREDIT_SALE | UNKNOWN | `{"customer_name":"Chinedu","product_name":"standing fan","quantity":1,"total_amount_ngn":45000,"due_date_text":"next week"}` | `{}` | 0.45 | intent misclassification |
| EN-004 | Ngozi has paid the 25k she owed me. | MARK_DEBT_PAID | RECORD_EXPENSE | `{"customer_name":"Ngozi","amount_paid_ngn":25000}` | `{"amount":25000}` | 0.94 | intent misclassification |
| EN-005 | I bought 20 cartons of noodles from Mama T for 96,000 naira. | RECORD_SUPPLIER_PURCHASE | UNKNOWN | `{"supplier_name":"Mama T","product_name":"cartons of noodles","quantity":20,"total_cost_ngn":96000}` | `{}` | 0.45 | intent misclassification |
| EN-010 | Who still owes me money? | DEBT_QUERY | UNKNOWN | `{}` | `{}` | 0.45 | intent misclassification |
| EN-011 | Show me Amina's customer details. | CUSTOMER_QUERY | CUSTOMER_QUERY | `{"customer_name":"Amina"}` | `{}` | 0.91 | entity missing or incorrectly normalised |
| EN-012 | What has Emeka bought from me before? | CUSTOMER_HISTORY | UNKNOWN | `{"customer_name":"Emeka"}` | `{}` | 0.45 | intent misclassification |
| EN-018 | Delivery fee for Lekki should be ₦3,500. | SET_DELIVERY_FEE | UNKNOWN | `{"location":"Lekki","delivery_fee_ngn":3500}` | `{}` | 0.45 | intent misclassification |
| EN-019 | Order ES-104 has gone out for delivery. | MARK_DISPATCHED | UNKNOWN | `{"order_id":"ES-104"}` | `{}` | 0.45 | intent misclassification |
| EN-020 | Pause the reminder for Blessing until Friday. | PAUSE_REMINDER | UNKNOWN | `{"customer_name":"Blessing","resume_date_text":"Friday"}` | `{}` | 0.45 | intent misclassification |
| EN-021 | Send the new-arrivals flyer to my customers. | SEND_FLYER | UNKNOWN | `{"flyer_name":"new arrivals","audience":"customers"}` | `{}` | 0.45 | intent misclassification |
| EN-022 | Send me my dashboard link. | DASHBOARD_LINK | UNKNOWN | `{}` | `{}` | 0.45 | intent misclassification |
| PG-003 | Ngozi don pay the 25k wey she owe me. | MARK_DEBT_PAID | MARK_DEBT_PAID | `{"customer_name":"Ngozi","amount_paid_ngn":25000}` | `{}` | 0.90 | entity missing or incorrectly normalised |
| PG-006 | Give Chinedu one standing fan on credit, e go pay next week. | RECORD_CREDIT_SALE | UNKNOWN | `{"customer_name":"Chinedu","product_name":"standing fan","quantity":1,"due_date_text":"next week"}` | `{}` | 0.45 | intent misclassification |
| PG-007 | I buy 20 cartons of noodles from Mama T for 96k. | RECORD_SUPPLIER_PURCHASE | UNKNOWN | `{"supplier_name":"Mama T","product_name":"cartons of noodles","quantity":20,"total_cost_ngn":96000}` | `{}` | 0.45 | intent misclassification |
| PG-010 | Who still dey owe me money? | DEBT_QUERY | UNKNOWN | `{}` | `{}` | 0.45 | intent misclassification |
| PG-011 | Find Amina customer details for me. | CUSTOMER_QUERY | CUSTOMER_QUERY | `{"customer_name":"Amina"}` | `{}` | 0.91 | entity missing or incorrectly normalised |
| PG-012 | Wetin Emeka don buy from me before? | CUSTOMER_HISTORY | UNKNOWN | `{"customer_name":"Emeka"}` | `{}` | 0.45 | intent misclassification |
| PG-015 | Delivery fee for Lekki make e be ₦3,500. | SET_DELIVERY_FEE | UNKNOWN | `{"location":"Lekki","delivery_fee_ngn":3500}` | `{}` | 0.45 | intent misclassification |
| PG-016 | Order ES-104 don dispatch, update the status. | MARK_DISPATCHED | UNKNOWN | `{"order_id":"ES-104"}` | `{}` | 0.45 | intent misclassification |
| PG-017 | Pause Blessing reminder till Friday. | PAUSE_REMINDER | UNKNOWN | `{"customer_name":"Blessing","resume_date_text":"Friday"}` | `{}` | 0.45 | intent misclassification |
| PG-018 | Send the new-arrivals flyer give my customers. | SEND_FLYER | UNKNOWN | `{"flyer_name":"new arrivals","audience":"customers"}` | `{}` | 0.45 | intent misclassification |
| PG-019 | Abeg send my dashboard link. | DASHBOARD_LINK | UNKNOWN | `{}` | `{}` | 0.45 | intent misclassification |

## Confusion matrix (observed pairs)

| Expected → predicted | Count |
| --- | ---: |
| ADD_STOCK → ADD_STOCK | 6 |
| APPROVE_PRICE_CHANGE → APPROVE_PRICE_CHANGE | 8 |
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
| HIDE_PRODUCT → HIDE_PRODUCT | 2 |
| LIST_PRODUCT → LIST_PRODUCT | 5 |
| MARK_DEBT_PAID → MARK_DEBT_PAID | 1 |
| MARK_DEBT_PAID → RECORD_EXPENSE | 1 |
| MARK_DISPATCHED → UNKNOWN | 2 |
| PAUSE_REMINDER → UNKNOWN | 2 |
| RECORD_COST_UPDATE → RECORD_COST_UPDATE | 11 |
| RECORD_CREDIT_SALE → UNKNOWN | 2 |
| RECORD_EXPENSE → RECORD_EXPENSE | 11 |
| RECORD_SALE → RECORD_SALE | 13 |
| RECORD_SUPPLIER_PURCHASE → UNKNOWN | 2 |
| SEND_FLYER → UNKNOWN | 2 |
| SET_DELIVERY_FEE → UNKNOWN | 2 |
| SET_FLOOR_PRICE → SET_FLOOR_PRICE | 2 |
| SET_TARGET_MARGIN → SET_TARGET_MARGIN | 2 |
| STOCK_QUERY → STOCK_QUERY | 11 |
| UNKNOWN → UNKNOWN | 4 |

Every failed ID remains in the golden set and is therefore included automatically in the next regression run. Add a new paraphrase only after label review; do not duplicate an existing message or change a correct label to match model output.

## Golden-set coverage by intent and language

| Intent | Language | Count |
| --- | --- | ---: |
| ADD_STOCK | English | 3 |
| ADD_STOCK | Nigerian Pidgin | 3 |
| APPROVE_PRICE_CHANGE | English | 5 |
| APPROVE_PRICE_CHANGE | Nigerian Pidgin | 3 |
| BUYER_ACCEPT | English | 5 |
| BUYER_ACCEPT | Nigerian Pidgin | 5 |
| BUYER_OFFER | English | 9 |
| BUYER_OFFER | Nigerian Pidgin | 9 |
| BUYER_UNKNOWN | English | 4 |
| BUYER_UNKNOWN | Nigerian Pidgin | 4 |
| CANCEL | English | 1 |
| CANCEL | Nigerian Pidgin | 1 |
| CONFIRM | English | 5 |
| CONFIRM | Nigerian Pidgin | 2 |
| CUSTOMER_HISTORY | English | 1 |
| CUSTOMER_HISTORY | Nigerian Pidgin | 1 |
| CUSTOMER_QUERY | English | 1 |
| CUSTOMER_QUERY | Nigerian Pidgin | 1 |
| DAILY_REPORT | English | 7 |
| DAILY_REPORT | Nigerian Pidgin | 4 |
| DASHBOARD_LINK | English | 1 |
| DASHBOARD_LINK | Nigerian Pidgin | 1 |
| DEBT_QUERY | English | 1 |
| DEBT_QUERY | Nigerian Pidgin | 1 |
| DENY | English | 3 |
| DENY | Nigerian Pidgin | 2 |
| EDIT_PRODUCT | English | 2 |
| EDIT_PRODUCT | Nigerian Pidgin | 4 |
| HELP | English | 1 |
| HELP | Nigerian Pidgin | 1 |
| HIDE_PRODUCT | English | 1 |
| HIDE_PRODUCT | Nigerian Pidgin | 1 |
| LIST_PRODUCT | English | 3 |
| LIST_PRODUCT | Nigerian Pidgin | 2 |
| MARK_DEBT_PAID | English | 1 |
| MARK_DEBT_PAID | Nigerian Pidgin | 1 |
| MARK_DISPATCHED | English | 1 |
| MARK_DISPATCHED | Nigerian Pidgin | 1 |
| PAUSE_REMINDER | English | 1 |
| PAUSE_REMINDER | Nigerian Pidgin | 1 |
| RECORD_COST_UPDATE | English | 7 |
| RECORD_COST_UPDATE | Nigerian Pidgin | 4 |
| RECORD_CREDIT_SALE | English | 1 |
| RECORD_CREDIT_SALE | Nigerian Pidgin | 1 |
| RECORD_EXPENSE | English | 7 |
| RECORD_EXPENSE | Nigerian Pidgin | 4 |
| RECORD_SALE | English | 9 |
| RECORD_SALE | Nigerian Pidgin | 4 |
| RECORD_SUPPLIER_PURCHASE | English | 1 |
| RECORD_SUPPLIER_PURCHASE | Nigerian Pidgin | 1 |
| SEND_FLYER | English | 1 |
| SEND_FLYER | Nigerian Pidgin | 1 |
| SET_DELIVERY_FEE | English | 1 |
| SET_DELIVERY_FEE | Nigerian Pidgin | 1 |
| SET_FLOOR_PRICE | English | 1 |
| SET_FLOOR_PRICE | Nigerian Pidgin | 1 |
| SET_TARGET_MARGIN | English | 1 |
| SET_TARGET_MARGIN | Nigerian Pidgin | 1 |
| STOCK_QUERY | English | 7 |
| STOCK_QUERY | Nigerian Pidgin | 4 |
| UNKNOWN | English | 2 |
| UNKNOWN | Nigerian Pidgin | 2 |

Combined total: 166. PRD 17.12 target: 100+.

## Per-message results

| ID | Language | Expected intent | Predicted intent | Confidence | Source | Expected entities matched | Confirmation branch |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| EN-001 | English | LIST_PRODUCT | LIST_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-002 | English | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-003 | English | RECORD_CREDIT_SALE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-004 | English | MARK_DEBT_PAID | RECORD_EXPENSE | 0.94 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-005 | English | RECORD_SUPPLIER_PURCHASE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-006 | English | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-007 | English | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-008 | English | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-009 | English | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-010 | English | DEBT_QUERY | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-011 | English | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.91 | rule-based | No | READ_BACK_AND_CONFIRM |
| EN-012 | English | CUSTOMER_HISTORY | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-013 | English | EDIT_PRODUCT | EDIT_PRODUCT | 0.91 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-014 | English | ADD_STOCK | ADD_STOCK | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-015 | English | HIDE_PRODUCT | HIDE_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-016 | English | SET_FLOOR_PRICE | SET_FLOOR_PRICE | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-017 | English | SET_TARGET_MARGIN | SET_TARGET_MARGIN | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-018 | English | SET_DELIVERY_FEE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-019 | English | MARK_DISPATCHED | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-020 | English | PAUSE_REMINDER | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-021 | English | SEND_FLYER | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| EN-022 | English | DASHBOARD_LINK | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-023 | English | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-024 | English | CONFIRM | CONFIRM | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-025 | English | DENY | DENY | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-026 | English | CANCEL | CANCEL | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-027 | English | HELP | HELP | 0.90 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-028 | English | UNKNOWN | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-029 | English | LIST_PRODUCT | LIST_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-030 | English | EDIT_PRODUCT | EDIT_PRODUCT | 0.91 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-031 | English | ADD_STOCK | ADD_STOCK | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-032 | English | CONFIRM | CONFIRM | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-033 | English | DENY | DENY | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-034 | English | UNKNOWN | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-035 | English | LIST_PRODUCT | LIST_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-036 | English | ADD_STOCK | ADD_STOCK | 0.78 | rule-based | Yes | CLARIFY_THEN_CONFIRM |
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
| PG-005 | Nigerian Pidgin | SET_FLOOR_PRICE | SET_FLOOR_PRICE | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-006 | Nigerian Pidgin | RECORD_CREDIT_SALE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-007 | Nigerian Pidgin | RECORD_SUPPLIER_PURCHASE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-008 | Nigerian Pidgin | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-009 | Nigerian Pidgin | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-010 | Nigerian Pidgin | DEBT_QUERY | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-011 | Nigerian Pidgin | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.91 | rule-based | No | READ_BACK_AND_CONFIRM |
| PG-012 | Nigerian Pidgin | CUSTOMER_HISTORY | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-013 | Nigerian Pidgin | HIDE_PRODUCT | HIDE_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-014 | Nigerian Pidgin | SET_TARGET_MARGIN | SET_TARGET_MARGIN | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-015 | Nigerian Pidgin | SET_DELIVERY_FEE | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-016 | Nigerian Pidgin | MARK_DISPATCHED | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-017 | Nigerian Pidgin | PAUSE_REMINDER | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-018 | Nigerian Pidgin | SEND_FLYER | UNKNOWN | 0.45 | rule-based | No | REPEAT_REPHRASE_OR_TYPE |
| PG-019 | Nigerian Pidgin | DASHBOARD_LINK | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-020 | Nigerian Pidgin | APPROVE_PRICE_CHANGE | APPROVE_PRICE_CHANGE | 0.97 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-021 | Nigerian Pidgin | CANCEL | CANCEL | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-022 | Nigerian Pidgin | HELP | HELP | 0.90 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-023 | Nigerian Pidgin | UNKNOWN | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-024 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.78 | rule-based | Yes | CLARIFY_THEN_CONFIRM |
| PG-025 | Nigerian Pidgin | LIST_PRODUCT | LIST_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-026 | Nigerian Pidgin | CONFIRM | CONFIRM | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-027 | Nigerian Pidgin | DENY | DENY | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-028 | Nigerian Pidgin | EDIT_PRODUCT | EDIT_PRODUCT | 0.91 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-029 | Nigerian Pidgin | ADD_STOCK | ADD_STOCK | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-030 | Nigerian Pidgin | LIST_PRODUCT | LIST_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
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
