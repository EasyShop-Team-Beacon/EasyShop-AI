# Day 4 AI Track review

**Reviewed:** 2026-10-23 (Africa/Lagos)

| Check | Current evidence | Status |
| --- | --- | --- |
| LIST orchestration | Exact PRD listing, three-photo hand-off, M2, confirmed create, photo call, flyer retry, M3–M5 covered by automated tests | Pass for AI half |
| Real end-to-end integration | Products, photo cleaning, and flyer endpoints are represented by injected test doubles; no live Backend endpoint is connected | External blocker |
| AI ↔ Backend contract | Candidate v1 is documented with payloads, ownership, minimisation, retry and error rules | Pending Backend/Frontend sign-off |
| Confirmation safety | LIST, EDIT and ADD_STOCK mutate only after CONFIRM; DENY enters correction; CANCEL clears state | Pass |
| Interruptions | Empty/stale Yes, mid-flow question parking, continuation prompt, and CANCEL are tested | Pass |
| Validation | Ambiguous/not-found products, bad values, stock maximum, cost warning, floor conflict, missing photo and long/failed voice are covered | Pass |
| Golden set | 36 English + 36 Pidgin = 72 rows; every intent remains represented at least twice; PG-031–PG-036 approved aloud | Pass |
| Evaluation run 2 | 72 real cases: intent 100% overall/English/Pidgin, entity F1 96.6%, LIST golden-set task success 100%, broader Day 3–4 task success 88.0%, text p95 1,288 ms | Pass |
| Prompt run | 24 real cases; strict exact-entity comparison | 24/24 pass |
| Voice latency | Generated 30.0065-second OGG/Opus note | Pass at 1,604 ms |
| Copy | M2–M5 match supplied PRD text; M17/M18 exist as safe templates | Exact PRD M17/M18 source text not supplied |
| Secrets | Repository scans and tests must remain clean; credentials stay only in local environment/provider secret storage | Recheck before commit |

## Daily lead-sync blockers

1. Backend and Frontend must review and sign the candidate contract, provide the
   live authenticated endpoints, and confirm Cloudinary versus `sharp`.
2. The source PRD must be supplied to verify M17 and M18 word-for-word.
3. A single labelled voice sample validates the path but is too small to claim a
   representative voice-transcription accuracy percentage.

