# Evaluation run 3

**Date:** 2026-10-23T15:29:04.026Z
**Mode:** provider
**Configured instruction model:** openai/gpt-oss-20b
**Configured fallback model:** openai/gpt-oss-120b
**Buyer examples evaluated:** 24
**Combined golden-set count:** 96
**Sources:** rule-first 20; provider 4
**Provider tokens:** 1964

## Results

| Metric | Result |
| --- | ---: |
| Overall buyer type accuracy | 100.0% |
| English buyer type accuracy | 100.0% |
| Pidgin buyer type accuracy | 100.0% |
| BUYER_OFFER accuracy | 100.0% |
| BUYER_ACCEPT accuracy | 100.0% |
| BUYER_UNKNOWN accuracy | 100.0% |
| Offer amount accuracy | 100.0% |

## Latency and quota

- Buyer interpretation p95: 1073 ms; NFR target is under 5,000 ms.
- Provider calls: 4; provider tokens: 1964; no 429 observed in this run.
- Rule-first outputs are production runtime outputs, not mocked predictions. Provider fallback is reserved for unclear messages.

## Confusion matrix

| Expected → predicted | Count |
| --- | ---: |
| BUYER_ACCEPT → BUYER_ACCEPT | 6 |
| BUYER_OFFER → BUYER_OFFER | 14 |
| BUYER_UNKNOWN → BUYER_UNKNOWN | 4 |

## Per-message evidence

| ID | Language | Expected | Predicted | Amount matched | Confidence | Source | Latency ms |
| --- | --- | --- | --- | --- | ---: | --- | ---: |
| EN-BUY-001 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 1 |
| EN-BUY-002 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| EN-BUY-003 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 1 |
| EN-BUY-004 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| EN-BUY-005 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| EN-BUY-006 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| EN-BUY-007 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.78 | rule-based | 0 |
| EN-BUY-008 | English | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
| EN-BUY-009 | English | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
| EN-BUY-010 | English | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
| EN-BUY-011 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.45 | provider | 1073 |
| EN-BUY-012 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.45 | provider | 1046 |
| PG-BUY-001 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| PG-BUY-002 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| PG-BUY-003 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| PG-BUY-004 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| PG-BUY-005 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| PG-BUY-006 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| PG-BUY-007 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | Yes | 0.78 | rule-based | 0 |
| PG-BUY-008 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
| PG-BUY-009 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
| PG-BUY-010 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
| PG-BUY-011 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.45 | provider | 788 |
| PG-BUY-012 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.45 | provider | 1447 |

## Golden-set growth

The combined golden set contains 96 messages. The PRD 17.12 target is 100+, so it is currently 4 messages short and at risk until Day 6 additions are reviewed.
