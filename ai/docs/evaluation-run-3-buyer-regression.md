# Evaluation run 3

**Date:** 2026-10-23T23:13:03.233Z
**Mode:** provider
**Configured instruction model:** openai/gpt-oss-20b
**Configured fallback model:** openai/gpt-oss-120b
**Buyer examples evaluated:** 36
**Combined golden-set count:** 108
**Sources:** rule-first 30; provider 6; provider fallback 0
**Provider tokens:** 2635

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

- Buyer interpretation p95: 1317 ms; NFR target is under 5,000 ms.
- Successful provider calls: 6; provider tokens: 2635; provider fallbacks: 0.
- Rule-first outputs are production runtime outputs, not mocked predictions. Provider fallback is reserved for unclear messages.

## Confusion matrix

| Expected → predicted | Count |
| --- | ---: |
| BUYER_ACCEPT → BUYER_ACCEPT | 10 |
| BUYER_OFFER → BUYER_OFFER | 18 |
| BUYER_UNKNOWN → BUYER_UNKNOWN | 8 |

## Per-message evidence

| ID | Language | Expected | Predicted | Amount matched | Confidence | Source | Latency ms |
| --- | --- | --- | --- | --- | ---: | --- | ---: |
| EN-BUY-001 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 1 |
| EN-BUY-002 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| EN-BUY-003 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| EN-BUY-004 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| EN-BUY-005 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| EN-BUY-006 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| EN-BUY-007 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.78 | rule-based | 0 |
| EN-BUY-008 | English | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
| EN-BUY-009 | English | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
| EN-BUY-010 | English | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
| EN-BUY-011 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.45 | provider | 1244 |
| EN-BUY-012 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.45 | provider | 1772 |
| EN-BUY-013 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.90 | rule-based | 1 |
| EN-BUY-014 | English | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| EN-BUY-015 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.40 | rule-based | 0 |
| EN-BUY-016 | English | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.45 | provider | 626 |
| EN-BUY-017 | English | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
| EN-BUY-018 | English | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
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
| PG-BUY-011 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.45 | provider | 885 |
| PG-BUY-012 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.45 | provider | 1317 |
| PG-BUY-013 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | Yes | 0.90 | rule-based | 0 |
| PG-BUY-014 | Nigerian Pidgin | BUYER_OFFER | BUYER_OFFER | Yes | 0.95 | rule-based | 0 |
| PG-BUY-015 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.40 | rule-based | 0 |
| PG-BUY-016 | Nigerian Pidgin | BUYER_UNKNOWN | BUYER_UNKNOWN | Yes | 0.45 | provider | 776 |
| PG-BUY-017 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |
| PG-BUY-018 | Nigerian Pidgin | BUYER_ACCEPT | BUYER_ACCEPT | Yes | 0.97 | rule-based | 0 |

## Golden-set growth

The combined golden set contains 108 messages. The PRD 17.12 target is 100+, so it is currently 0 messages short and at risk until Day 6 additions are reviewed.
