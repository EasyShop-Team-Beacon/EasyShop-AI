# Groq quota log

Use this log for daily test and evaluation traffic. Alert AI Track when any
remaining headroom is 20% or lower.

| Date (Africa/Lagos) | Workload | Model role | Requests | Tokens | Audio seconds | Remaining headroom | Alert |
| --- | --- | --- | ---: | ---: | ---: | --- | --- |
| 2026-10-22 | Connection smoke test | Instruction | 2 | Captured in provider response | 0 | Below daily and minute limits | No |
| 2026-10-22 | Connection smoke test | Speech-to-text | 1 | n.a. | 2.8955 | Below hourly and daily limits | No |
| 2026-10-23 | Final audited evaluation run 1 | Instruction | 58 provider calls; 8 deterministic routes | 45,882 total | 0 | Run used 5.8% of the 1,000-request daily cap; no 429 observed | No |
| 2026-10-23 | Provider diagnostic after sandbox-only fallback run | Instruction | 1 provider call | 725 total | 0 | Provider reachable; no 429 observed | No |
| 2026-10-23 | Regenerated evaluation run 1 with full per-message evidence | Instruction | 58 provider calls; 8 deterministic routes | 45,985 total | 0 | Audited evaluation traffic totals 117 requests (11.7% of daily cap); no 429 observed | No |
| 2026-10-23 | Final provider rerun after report entry-guard fix | Instruction | 58 provider calls; 8 deterministic routes | 45,916 total | 0 | Audited evaluation traffic totals 175 requests (17.5% of daily cap); no 429 observed | No |
| 2026-10-23 | Day 4 evaluation run 2, pre-hardening audit | Instruction | 62 provider calls; 10 deterministic routes | 48,488 total | 0 | Account-wide total must be checked in console; no 429 observed | No |
| 2026-10-23 | Two Day 4 prompt audits before final counters | Instruction | 32 provider attempts; 16 deterministic routes | Partial; not aggregated by the earlier harness | 0 | No 429 observed; final harness now records totals | No |
| 2026-10-23 | Final Day 4 evaluation run 2 | Instruction | 62 provider calls; 10 deterministic routes | 52,424 total | 0 | Final run passed; no 429 observed | No |
| 2026-10-23 | Final strict Day 4 prompt audit | Instruction | 16 provider calls; 8 deterministic routes | 13,389 total | 0 | 24/24 passed; no 429 observed | No |
| 2026-10-23 | 30-second voice latency test | Speech-to-text | 1 | n.a. | 30.0065 | 1,604 ms, under the 10-second NFR target | No |

Earlier development and prompt-test calls on the same date predate complete
token aggregation. Treat the console as the authority for account-wide daily
remaining quota; do not subtract only this table from the cap.

The known Day 4 work above added 172 instruction-provider requests/attempts and
one speech request. Together with earlier audited traffic, at least 347 of the
1,000 daily instruction-request allowance was used (34.7%); this is not within
20% of the daily cap. The known speech total is 32.902 seconds, far below both
the 7,200-second hourly and 28,800-second daily caps. Tokens-per-minute is a
sliding provider window and cannot be reconstructed safely from run totals;
the live Groq console remains authoritative. No live 429 occurred.

## Day 4 latency

| Stage | Measurement | Target | Result |
| --- | ---: | ---: | --- |
| Text classification | p95 1,288 ms across the final 62 provider calls | p95 under 5,000 ms | Pass |
| Voice transcription | 1,604 ms for a generated 30.0065-second OGG/Opus note | under 10,000 ms | Pass |

The existing 2.8955-second labelled smoke sample was transcribed exactly on its
recorded connection run. That is 100% exact-sentence success for `n=1`, but it
is not a representative voice-accuracy benchmark and cannot substantiate the
PRD's >85% target without a larger labelled voice set.

## Runtime tracking

`ai/lib/quota.js` provides a daily tracker for STT request/audio usage and
primary/fallback instruction-model request and token usage. It calculates
remaining headroom against the limits below and raises an alert when any
tracked limit has 20% or less remaining. Both role separation and headroom
calculation are covered by automated tests. Runtime callers pass the same
logger into transcription and NLU so future traffic is counted from the start
of the process.

## Limits used

- Speech-to-text: 2,000 requests/day, 7,200 audio seconds/hour, 28,800 audio seconds/day.
- Each configured instruction-model role: 1,000 requests/day and 8,000 tokens/minute.
- The runtime reads model identifiers only from `../config/models.js`.
