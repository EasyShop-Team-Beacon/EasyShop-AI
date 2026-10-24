# Evaluation run 6

**Run date:** 2026-10-24 (Africa/Lagos)
**Scope:** Day 10 MARK_DISPATCHED, dispute-language and status-copy additions
**Mode:** deterministic production paths

| Check | Passed | Total | Result |
| --- | ---: | ---: | --- |
| English Day 10 golden rows | 12 | 12 | Pass |
| Pidgin Day 10 golden rows | 11 | 11 | Pass |
| M11–M13 exact EN/PG copy | 6 | 6 | Pass |
| Total | 29 | 29 | Pass |

The complete automated repository suite also passed 128/128 after the Day 10
changes.

The evaluator reads both CSV files, checks every `EN-T2-` and `PG-T2-`
row, and compares exact structured output. CSV validation also confirmed the
six-column schema, unique IDs and valid JSON entities.

Provider-backed combined-set evaluation remains deferred because the earlier
full run did not complete inside the active quota window. No partial provider
result is presented as evaluation run 6.
