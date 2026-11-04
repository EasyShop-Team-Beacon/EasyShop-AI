# Day 9 transcription results

**Date:** 2026-10-24 (Africa/Lagos)

| Sample | Duration | Result | Latency |
| --- | ---: | --- | ---: |
| Labelled English smoke note | 2.8955 seconds | Exact transcript; downstream STOCK_QUERY correct | 381 ms |
| Generated 30-second latency note | 30.0065 seconds | Transcription completed inside NFR | 1,604 ms |

Seven reviewed human notes were subsequently supplied and run through the production speech pipeline. The originals were preserved. Success was measured by whether the downstream deterministic NLU recovered the expected intent and every required entity, not by punctuation or word-for-word transcription.

## Seven-note review set

Record each line as a separate, clear voice note. Do not include sensitive information.

| Note | Language | Script | Expected intent |
| ---: | --- | --- | --- |
| 1 | English | Designer heels, selling for 45k, cost 30k, I have 10 pairs. | LIST_PRODUCT |
| 2 | Pidgin | I wan list blue slippers, eight pairs, sell am 12k, cost na 7k. | LIST_PRODUCT |
| 3 | English | I just sold two bags for 70k. | RECORD_SALE |
| 4 | Pidgin | I don spend 5k for transport. | RECORD_EXPENSE |
| 5 | English | How many heels remain? | STOCK_QUERY |
| 6 | Pidgin | How market be today? | DAILY_REPORT |
| 7 | Mixed | Cost of shoes don increase to 34k. | RECORD_COST_UPDATE |

Two measurements are reported separately:

- **Raw transcription success:** the unmodified provider transcript must preserve enough meaning and entities for downstream extraction. This is the PRD voice-transcription KPI.
- **Recovered pipeline success:** narrowly scoped normalization may repair known ASR confusions before downstream extraction. This measures application resilience, not raw transcription accuracy.

## Final measured results

The initial unhinted run passed 3/7 (42.9%). Adding the provider-supported `en` language hint and Nigerian business vocabulary improved the raw result to 4/7 (57.1%). Three narrowly scoped normalizations were then added for recurring ASR confusions in listing/Pidgin context; unrelated English text is left unchanged. With those repairs, the complete downstream pipeline passed 6/7 (85.7%).

| Note | Raw transcript | Production transcript | Downstream result | Latency |
| ---: | --- | --- | --- | ---: |
| 1 | Designer Eels, selling for 45k, cost 30k, I have 10p. | Designer heels, selling for 45k, cost 30k, I have 10 pairs. | LIST_PRODUCT + all required entities — Pass | 1,049 ms |
| 2 | I won list blue slippers, 8 piers, sell am 12k, cost na 7k. | I wan list blue slippers, 8 pairs, sell am 12k, cost na 7k. | LIST_PRODUCT + all required entities — Pass | 444 ms |
| 3 | I just sold two bags for 70k. | Unchanged | RECORD_SALE + all required entities — Pass | 466 ms |
| 4 | I don't spend 5k for transport. | I don spend 5k for transport. | RECORD_EXPENSE + all required entities — Pass | 429 ms |
| 5 | How many heels remain? | Unchanged | STOCK_QUERY + all required entities — Pass | 425 ms |
| 6 | How market be today? | Unchanged | DAILY_REPORT — Pass | 445 ms |
| 7 | Cost of shoes, don, increase to 34k. | Unchanged | RECORD_COST_UPDATE intent correct; product entity mismatch — Fail | 436 ms |

## Decision

- **Raw voice-transcription KPI:** 4/7 = **57.1% — Fail** against the PRD target of >85%.
- **Recovered voice-to-intent pipeline:** 6/7 = **85.7% — Pass**, but this must not be represented as raw transcription accuracy.
- **Latency:** final-set p95 was 1,049 ms, below the 10-second voice NFR.

The voice KPI therefore remains open. The repaired pipeline is useful resilience evidence, but a new reviewed voice set must independently achieve at least 6/7 without relying on test-derived corrections before the PRD transcription target can be signed off.
