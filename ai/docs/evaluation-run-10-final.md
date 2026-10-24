# Evaluation run 10 final

**Date:** 2026-10-24T12:58:16.778Z
**Mode:** rule-based
**Configured instruction model:** openai/gpt-oss-20b
**Configured fallback model:** openai/gpt-oss-120b
**Examples:** 239
**Prediction sources:** provider 0; deterministic seller route 0; rule-based route 228; provider fallback 0
**Provider tokens:** 0

> Provider status: these figures are the complete deterministic fallback baseline. They verify outage behaviour but are not the PRD live-provider benchmark.

## Results

| Metric | Result | PRD target |
| --- | ---: | ---: |
| Intent accuracy overall | 100.0% | >90% |
| Intent accuracy English | 100.0% | — |
| Intent accuracy Pidgin | 100.0% | >80% |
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
| amount | 100.0% | 100.0% | 100.0% |
| amount_ngn | 100.0% | 100.0% | 100.0% |
| amount_owed | 100.0% | 100.0% | 100.0% |
| audience | 100.0% | 100.0% | 100.0% |
| confirmation | 90.0% | 100.0% | 94.7% |
| cost_per_unit | 100.0% | 100.0% | 100.0% |
| cost_price_ngn | 100.0% | 100.0% | 100.0% |
| customer | 100.0% | 100.0% | 100.0% |
| customer_name | 100.0% | 100.0% | 100.0% |
| delivery_fee_ngn | 100.0% | 100.0% | 100.0% |
| due_date | 100.0% | 100.0% | 100.0% |
| field | 100.0% | 100.0% | 100.0% |
| floor_price_ngn | 100.0% | 100.0% | 100.0% |
| flyer_name | 100.0% | 100.0% | 100.0% |
| item | 100.0% | 100.0% | 100.0% |
| location | 100.0% | 100.0% | 100.0% |
| new_cost_price | 100.0% | 100.0% | 100.0% |
| new_value | 100.0% | 100.0% | 100.0% |
| order_id | 100.0% | 100.0% | 100.0% |
| phone | 100.0% | 100.0% | 100.0% |
| product_name | 100.0% | 100.0% | 100.0% |
| quantity | 100.0% | 100.0% | 100.0% |
| reason | 100.0% | 100.0% | 100.0% |
| reporter | 100.0% | 100.0% | 100.0% |
| selling_price_ngn | 100.0% | 100.0% | 100.0% |
| supplier | 100.0% | 100.0% | 100.0% |
| target_margin_percent | 100.0% | 100.0% | 100.0% |
| total_amount | 100.0% | 100.0% | 100.0% |
| type | 100.0% | 100.0% | 100.0% |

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

## Comparison with run 9

| Metric | Run 9 | Run 10 | Change |
| --- | ---: | ---: | ---: |
| Intent accuracy overall | 83.1% | 100.0% | 16.9% |
| Intent accuracy English | 84.0% | 100.0% | 16.0% |
| Intent accuracy Pidgin | 81.9% | 100.0% | 18.1% |
| Entity F1 | 92.4% | 100.0% | 7.6% |
| End-to-end task success | 87.2% | 100.0% | 12.8% |

Run 5 changes: in-flight deduplication, per-seller serialisation, pending-flow isolation, Tier 1 hide/target-margin completion, and three LIST → SELL → KNOW simulator runs were added.

## Latency and voice evidence

- Provider text-classification p95: not measured in rule-only mode (NFR target: under 5,000 ms for 95% of text replies).
- Observed primary instruction-model peak: 0 tokens in a rolling 60-second window.
- Observed provider fallback-model usage: 0 requests and 0 tokens; rule-based fallback handled 0 provider failures.
- Voice evidence: the labelled smoke sample was exact and the 30-second latency test passed, but one labelled sample is insufficient to substantiate the >85% transcription-accuracy target.

## Failure analysis

No intent or expected-entity failures in this run.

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
| CUSTOMER_HISTORY → CUSTOMER_HISTORY | 10 |
| CUSTOMER_QUERY → CUSTOMER_QUERY | 8 |
| DAILY_REPORT → DAILY_REPORT | 11 |
| DASHBOARD_LINK → DASHBOARD_LINK | 2 |
| DEBT_QUERY → DEBT_QUERY | 2 |
| DENY → DENY | 5 |
| EDIT_PRODUCT → EDIT_PRODUCT | 6 |
| HELP → HELP | 2 |
| HIDE_PRODUCT → HIDE_PRODUCT | 2 |
| LIST_PRODUCT → LIST_PRODUCT | 5 |
| MARK_DEBT_PAID → MARK_DEBT_PAID | 10 |
| MARK_DISPATCHED → MARK_DISPATCHED | 12 |
| PAUSE_REMINDER → PAUSE_REMINDER | 10 |
| RECORD_COST_UPDATE → RECORD_COST_UPDATE | 11 |
| RECORD_CREDIT_SALE → RECORD_CREDIT_SALE | 12 |
| RECORD_EXPENSE → RECORD_EXPENSE | 11 |
| RECORD_SALE → RECORD_SALE | 13 |
| RECORD_SUPPLIER_PURCHASE → RECORD_SUPPLIER_PURCHASE | 12 |
| SEND_FLYER → SEND_FLYER | 2 |
| SET_DELIVERY_FEE → SET_DELIVERY_FEE | 2 |
| SET_FLOOR_PRICE → SET_FLOOR_PRICE | 2 |
| SET_TARGET_MARGIN → SET_TARGET_MARGIN | 2 |
| STOCK_QUERY → STOCK_QUERY | 11 |
| UNKNOWN → UNKNOWN | 17 |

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
| CUSTOMER_HISTORY | English | 5 |
| CUSTOMER_HISTORY | Nigerian Pidgin | 5 |
| CUSTOMER_QUERY | English | 4 |
| CUSTOMER_QUERY | Nigerian Pidgin | 4 |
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
| MARK_DEBT_PAID | English | 5 |
| MARK_DEBT_PAID | Nigerian Pidgin | 5 |
| MARK_DISPATCHED | English | 6 |
| MARK_DISPATCHED | Nigerian Pidgin | 6 |
| PAUSE_REMINDER | English | 5 |
| PAUSE_REMINDER | Nigerian Pidgin | 5 |
| RECORD_COST_UPDATE | English | 7 |
| RECORD_COST_UPDATE | Nigerian Pidgin | 4 |
| RECORD_CREDIT_SALE | English | 6 |
| RECORD_CREDIT_SALE | Nigerian Pidgin | 6 |
| RECORD_EXPENSE | English | 7 |
| RECORD_EXPENSE | Nigerian Pidgin | 4 |
| RECORD_SALE | English | 9 |
| RECORD_SALE | Nigerian Pidgin | 4 |
| RECORD_SUPPLIER_PURCHASE | English | 6 |
| RECORD_SUPPLIER_PURCHASE | Nigerian Pidgin | 6 |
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
| UNKNOWN | English | 9 |
| UNKNOWN | Nigerian Pidgin | 8 |

Combined total: 239. PRD 17.12 target: 100+.

## Per-message results

| ID | Language | Expected intent | Predicted intent | Confidence | Source | Expected entities matched | Confirmation branch |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| EN-001 | English | LIST_PRODUCT | LIST_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-002 | English | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-003 | English | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-004 | English | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-005 | English | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-006 | English | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-007 | English | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-008 | English | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-009 | English | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-010 | English | DEBT_QUERY | DEBT_QUERY | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-011 | English | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.91 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-012 | English | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-013 | English | EDIT_PRODUCT | EDIT_PRODUCT | 0.91 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-014 | English | ADD_STOCK | ADD_STOCK | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-015 | English | HIDE_PRODUCT | HIDE_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-016 | English | SET_FLOOR_PRICE | SET_FLOOR_PRICE | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-017 | English | SET_TARGET_MARGIN | SET_TARGET_MARGIN | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-018 | English | SET_DELIVERY_FEE | SET_DELIVERY_FEE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-019 | English | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-020 | English | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-021 | English | SEND_FLYER | SEND_FLYER | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-022 | English | DASHBOARD_LINK | DASHBOARD_LINK | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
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
| EN-T2-001 | English | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2-002 | English | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2-003 | English | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2-004 | English | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2-005 | English | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2-006 | English | UNKNOWN | UNKNOWN | 0.45 | deterministic-dispute-route | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-T2-007 | English | UNKNOWN | UNKNOWN | 0.45 | deterministic-dispute-route | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-T2-008 | English | UNKNOWN | UNKNOWN | 0.45 | deterministic-dispute-route | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-T2-009 | English | UNKNOWN | UNKNOWN | 0.45 | deterministic-dispute-route | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-T2-010 | English | UNKNOWN | UNKNOWN | 0.45 | deterministic-dispute-route | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-T2-011 | English | UNKNOWN | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-T2-012 | English | UNKNOWN | UNKNOWN | 0.45 | rule-based | Yes | REPEAT_REPHRASE_OR_TYPE |
| EN-T2B-001 | English | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-002 | English | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-003 | English | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-004 | English | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-005 | English | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-006 | English | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-007 | English | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-008 | English | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-009 | English | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-010 | English | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-011 | English | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-012 | English | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-013 | English | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-014 | English | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-015 | English | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-016 | English | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-017 | English | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-018 | English | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-019 | English | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-020 | English | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-021 | English | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-022 | English | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-023 | English | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-024 | English | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| EN-T2B-025 | English | PAUSE_REMINDER | PAUSE_REMINDER | 0.78 | rule-based | Yes | CLARIFY_THEN_CONFIRM |
| PG-001 | Nigerian Pidgin | RECORD_SALE | RECORD_SALE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-002 | Nigerian Pidgin | DAILY_REPORT | DAILY_REPORT | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-003 | Nigerian Pidgin | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-004 | Nigerian Pidgin | STOCK_QUERY | STOCK_QUERY | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-005 | Nigerian Pidgin | SET_FLOOR_PRICE | SET_FLOOR_PRICE | 0.92 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-006 | Nigerian Pidgin | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-007 | Nigerian Pidgin | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-008 | Nigerian Pidgin | RECORD_EXPENSE | RECORD_EXPENSE | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-009 | Nigerian Pidgin | RECORD_COST_UPDATE | RECORD_COST_UPDATE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-010 | Nigerian Pidgin | DEBT_QUERY | DEBT_QUERY | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-011 | Nigerian Pidgin | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.91 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-012 | Nigerian Pidgin | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-013 | Nigerian Pidgin | HIDE_PRODUCT | HIDE_PRODUCT | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-014 | Nigerian Pidgin | SET_TARGET_MARGIN | SET_TARGET_MARGIN | 0.93 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-015 | Nigerian Pidgin | SET_DELIVERY_FEE | SET_DELIVERY_FEE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-016 | Nigerian Pidgin | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-017 | Nigerian Pidgin | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-018 | Nigerian Pidgin | SEND_FLYER | SEND_FLYER | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-019 | Nigerian Pidgin | DASHBOARD_LINK | DASHBOARD_LINK | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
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
| PG-T2-001 | Nigerian Pidgin | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2-002 | Nigerian Pidgin | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2-003 | Nigerian Pidgin | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2-004 | Nigerian Pidgin | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2-005 | Nigerian Pidgin | MARK_DISPATCHED | MARK_DISPATCHED | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2-006 | Nigerian Pidgin | UNKNOWN | UNKNOWN | 0.45 | deterministic-dispute-route | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-T2-007 | Nigerian Pidgin | UNKNOWN | UNKNOWN | 0.45 | deterministic-dispute-route | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-T2-008 | Nigerian Pidgin | UNKNOWN | UNKNOWN | 0.45 | deterministic-dispute-route | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-T2-009 | Nigerian Pidgin | UNKNOWN | UNKNOWN | 0.45 | deterministic-dispute-route | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-T2-010 | Nigerian Pidgin | UNKNOWN | UNKNOWN | 0.45 | deterministic-dispute-route | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-T2-011 | Nigerian Pidgin | UNKNOWN | UNKNOWN | 0.45 | deterministic-dispute-route | Yes | REPEAT_REPHRASE_OR_TYPE |
| PG-T2B-001 | Nigerian Pidgin | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-002 | Nigerian Pidgin | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-003 | Nigerian Pidgin | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-004 | Nigerian Pidgin | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-005 | Nigerian Pidgin | RECORD_CREDIT_SALE | RECORD_CREDIT_SALE | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-006 | Nigerian Pidgin | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-007 | Nigerian Pidgin | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-008 | Nigerian Pidgin | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-009 | Nigerian Pidgin | MARK_DEBT_PAID | MARK_DEBT_PAID | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-010 | Nigerian Pidgin | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-011 | Nigerian Pidgin | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-012 | Nigerian Pidgin | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-013 | Nigerian Pidgin | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-014 | Nigerian Pidgin | RECORD_SUPPLIER_PURCHASE | RECORD_SUPPLIER_PURCHASE | 0.96 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-015 | Nigerian Pidgin | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-016 | Nigerian Pidgin | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-017 | Nigerian Pidgin | CUSTOMER_QUERY | CUSTOMER_QUERY | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-018 | Nigerian Pidgin | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-019 | Nigerian Pidgin | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-020 | Nigerian Pidgin | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-021 | Nigerian Pidgin | CUSTOMER_HISTORY | CUSTOMER_HISTORY | 0.94 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-022 | Nigerian Pidgin | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-023 | Nigerian Pidgin | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-024 | Nigerian Pidgin | PAUSE_REMINDER | PAUSE_REMINDER | 0.95 | rule-based | Yes | READ_BACK_AND_CONFIRM |
| PG-T2B-025 | Nigerian Pidgin | PAUSE_REMINDER | PAUSE_REMINDER | 0.78 | rule-based | Yes | CLARIFY_THEN_CONFIRM |
