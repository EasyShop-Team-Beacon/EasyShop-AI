# Day 16 final accuracy

**Date:** 2026-10-24 (Africa/Lagos)
**Configured models:** instruction `openai/gpt-oss-20b`; fallback `openai/gpt-oss-120b`; STT `whisper-large-v3-turbo`, sourced from `config/models.js`.
**Changes:** narrow existing-intent routes, frozen Tier 2 entity-contract reconciliation, decimal unit-cost parsing, intended low-confidence handling, and production dispute-route evaluation.

| Metric | Final deterministic result |
| --- | ---: |
| Combined examples | 239 |
| Overall intent | 100.0% |
| English intent | 100.0% |
| Pidgin intent | 100.0% |
| Priority/buyer entity F1 | 100.0% |
| Query/status classification | 100.0% |
| Day 3–4 task success | 100.0% |
| Tier 1 AI-half success | 100.0% |

Failure analysis: no intent, expected-entity or confidence-branch failure.

This is the fallback/outage result. A live-provider full-set result was not produced in this window and is not implied.
