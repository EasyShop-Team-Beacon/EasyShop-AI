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

Earlier development and prompt-test calls on the same date predate complete
token aggregation. Treat the console as the authority for account-wide daily
remaining quota; do not subtract only this table from the cap.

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
