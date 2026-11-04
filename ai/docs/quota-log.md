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
| 2026-10-23 | Day 4 fallback-model traffic | Instruction fallback model | 0 | 0 | 0 | Runtime rule fallback was used; configured provider fallback model was not called | No |
| 2026-10-23 | 30-second voice latency test | Speech-to-text | 1 | n.a. | 30.0065 | 1,604 ms, under the 10-second NFR target | No |
| 2026-10-23 | Final completeness-audit evaluation | Instruction | 62 provider calls; 10 deterministic routes | 50,009 total | 0 | Stricter entity-diff report; no 429 observed | No |
| 2026-10-23 | Final token-window-measured evaluation | Instruction | 62 provider calls; 10 deterministic routes | 50,339 total | 0 | Peak 18,484 tokens/60 s exceeded documented 8,000; future pacing raised to 9 s | **Yes** |
| 2026-10-23 | Day 5 buyer evaluation run 3 | Instruction + rules | 4 provider calls; 20 rule-first routes | 1,964 total | 0 | No 429; small addition to known daily usage | No |
| 2026-10-23 | Final Day 5 prompt audit | Instruction + rules | 6 provider calls; 6 rule-first routes | 4,293 total | 0 | 12/12 passed; no 429 | No |
| 2026-10-23 | Day 6 prompt audit | Instruction + rules | 13 provider calls; 10 rule-first routes | 8,211 total | 0 | 23/23 passed; no provider fallback | No |
| 2026-10-23 | Day 6 evaluation attempt before network diagnosis | Instruction + rules | 37 successful provider calls | 30,921 total | 0 | Partial evidence only; later calls fell back after the local network became unavailable | **Yes** |
| 2026-10-24 | Day 6 live connection recheck | Instruction | 2 attempts: one successful classification and one intentional malformed request | 196 on the successful request | 0 | Text provider reachable; malformed request correctly returned 400 | No |
| 2026-10-24 | Day 6 live connection recheck | Speech-to-text | 1 | n.a. | 2.8955 | Exact labelled transcript; provider reachable | No |
| 2026-10-24 | Final combined evaluation run 3 | Instruction + rules | 70 provider calls; 38 local routes | 59,535 total | 0 | Peak 5,848 tokens/minute; 0 provider fallbacks | No |
| 2026-10-24 | Post-fix buyer regression | Instruction + rules | 6 provider calls; 30 rule-first routes | 2,635 total | 0 | 36/36 passed; p95 1,317 ms; 0 provider fallbacks | No |
| 2026-10-24 | Day 7–8 KNOW prompt fallback run | Instruction + rules | 18 provider attempts fell back; 3 deterministic routes | 0 observed | 0 | 18/18 functional outputs passed through fallback; network/rate window did not provide live prompt evidence | **Yes** |
| 2026-10-24 | KNOW live connection diagnosis | Instruction | 1 success after 429 retry guidance | 196 | 0 | Text latency 18,279 ms missed the 5 s NFR during rate limiting | **Yes** |
| 2026-10-24 | KNOW live connection diagnosis | Speech-to-text | 1 | n.a. | 2.8955 | 506 ms; exact labelled transcript | No |
| 2026-10-24 | Full combined evaluation run 4 attempt | Instruction + rules | No complete total; run stopped without persisting partial predictions | No complete total | 0 | Sustained HTTP 429 responses continued for about 40 minutes despite 9-second pacing; retry after console quota headroom recovers | **Yes** |
| 2026-10-24 | Day 9 live connection check | Instruction | 1 successful text call plus intentional malformed request | 196 on successful request | 0 | 3,398 ms text latency; inside 5-second target | No |
| 2026-10-24 | Day 9 live connection check | Speech-to-text | 1 | n.a. | 2.8955 | 381 ms; exact labelled transcript | No |
| 2026-10-24 | Day 9 full live evaluation attempt | Instruction + rules | Incomplete; exact provider-call total unavailable | Incomplete; no partial total persisted | 0 | Paced at 9 seconds after provider attempts; stopped after more than 40 minutes without a completed report to protect demo quota | **Yes** |
| 2026-10-24 | Day 9 seven-note voice benchmark, three iterations | Speech-to-text | 21 | n.a. | 123.62 total | Raw STT: 4/7 (57.1%, KPI fail); normalized pipeline: 6/7 (85.7%); p95 1,049 ms | **Yes** |
| 2026-10-24 | Day 10 golden-set and status-copy evaluation | Deterministic rules | 0 provider calls | 0 | 0 | 23/23 structured cases and 6/6 copy cases passed without consuming quota | No |

Earlier development and prompt-test calls on the same date predate complete
token aggregation. Treat the console as the authority for account-wide daily
remaining quota; do not subtract only this table from the cap.

## Day 5 buyer latency

Evaluation run 3 measured buyer interpretation at p95 1,073 ms across 24
English/Pidgin messages, passing the under-5,000-ms text target. Twenty common
offers/acceptances took the production rule-first path; four unclear messages
used the configured instruction provider (1,964 tokens total). No 429 occurred.

The known Day 4 work above added 296 instruction-provider requests/attempts and
one speech request. Together with earlier audited traffic, at least 471 of the
1,000 daily instruction-request allowance was used (47.1%); this is not within
20% of the daily cap. The known speech total is 32.902 seconds, far below both
the 7,200-second hourly and 28,800-second daily caps. Earlier run totals cannot
reconstruct rolling token usage; the final harness run measured it directly as
shown below. The live Groq console remains authoritative. No live 429 occurred.

## Day 4 latency

| Stage | Measurement | Target | Result |
| --- | ---: | ---: | --- |
| Text classification | p95 1,869 ms across the final measured 62 provider calls | p95 under 5,000 ms | Pass |
| Primary-model token rate | Peak 18,484 tokens in a rolling 60-second window | 8,000 tokens/minute; alert at 6,400 | Alert; future default spacing increased to 9 seconds |
| Provider fallback-model token rate | 0 requests and 0 tokens | 8,000 tokens/minute; alert at 6,400 | Pass |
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

## Day 7–8 KNOW window

- Text: the connection check succeeded after provider 429 guidance, but 18,279 ms exceeded the 5,000 ms p95 target. The rule-based fallback remained available and the 18-case KNOW prompt run passed functionally through fallback.
- Voice: the 2.8955-second labelled sample completed in 506 ms. A 30-second test previously passed under 10 seconds; the labelled set is still too small to prove >85% transcription accuracy.
- Report generation: AI classification is local/provider NLU only. The under-5-second report-generation target cannot be measured until the live Backend report endpoint is connected.
- Alert: instruction traffic is currently rate-limited enough to trigger a latency alert. Keep evaluation pacing at or below documented token/request limits and use the Groq console as the authority for remaining account quota.
- Full-run disposition: the 166-message provider evaluation was stopped after about 40 minutes of sustained 429 responses. The harness saves only completed runs, so no partial provider metrics were written and `evaluation-run-4-final.md` is explicitly labelled as a deterministic fallback baseline.

## Days 11–13 final note

- The 50-row Tier 2 second-half evaluation used deterministic production rules: 50/50 intent and exact entities, zero provider requests and zero tokens.
- Local classification is below the 5-second text target, but that is not a network measurement.
- Prior voice latency checks remain below 10 seconds; report generation, order creation and payment-webhook latency are Backend-owned and were not re-measured.
- A full live-provider rerun was not claimed. Groq console headroom is authoritative, and earlier same-day runs encountered sustained 429s.

## Days 14–16 final note

- Run 8 evaluated 239 messages through deterministic production fallback: 239/239 intents, zero provider requests and zero provider tokens.
- The final automated suite passed 141/141 and the paced load test used no provider quota.
- A voice-latency attempt found no usable process credential and made no successful provider call.
- Live console check at 2026-10-24 (Africa/Lagos): organization `EasyShop-Team-Beacon`, Default Project. The October activity view displayed `adedoyin-local-dev: 7` API-key requests and no Playground requests; the page warns that data can lag by 15 minutes and is shown in UTC. This is a selected-month activity count, not a rolling daily counter.
- The same console check confirmed 1,000 requests/day and 8,000 tokens/minute for each configured instruction role; speech has 2,000 requests/day, 7,200 audio seconds/hour and 28,800/day. Projected October cost was $0.08 for instruction use and $0.00 for speech; the account is not billed until upgrade.
- Demo assessment: comfortable headroom for ordinary demo traffic, especially with deterministic fallback. Do not start another bulk live evaluation during the demo window without rechecking the console.
