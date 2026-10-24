# Day 9 AI readiness

**Assessment date:** 2026-10-24 (Africa/Lagos)
**Decision:** **Not ready to unlock Tier 2 yet.**

## Ready

- LIST → SELL → KNOW AI simulator passes three times: English, Pidgin and mixed.
- Every Tier 1 intent in the Day 9 matrix passes (20/20).
- Tier 1 intent accuracy, entity F1 and AI-half task success are each 100% in the local final evaluation.
- The combined English/Pidgin seller golden set contains 166 messages.
- Bargain interpretation/floor-boundary tests, Margin Guard AI contract and report AI contract pass.
- Same-seller concurrency, duplicate inbound IDs, pending-flow isolation and provider-down fallback are covered.
- Tier 1 fallback prompt suite passes 60/60.
- Text and voice latency samples are inside their NFR thresholds; documented quotas are suitable for the demo.
- Recovered voice-to-intent pipeline success is 6/7 (85.7%), and p95 transcription latency is 1,049 ms. Raw transcription success is only 4/7 (57.1%) and is not counted as a KPI pass.
- Day 9 native-speaker review is approved, with M16 read aloud in under 30 seconds.
- Day 10 requirements have been reviewed, but no Tier 2 plan or implementation has been added while this gate is open.

## Open blockers

| Blocker | What closes it |
| --- | --- |
| Raw voice transcription is 4/7 (57.1%), below >85% | Validate an audio/STT improvement on a new reviewed EN/PG/mixed set; at least 6/7 raw transcripts must preserve downstream intent and required entities without test-derived correction. |
| Exact M1/M17/M18 source copy is unavailable | Supply the PRD 10.8 English and Pidgin text or the relevant PRD page so exact matching can be verified. |
| Cross-track live evidence is absent | Backend/team run the three full flows and confirm PRD 17.8, 17.9 and 17.10 against the live endpoints/deployed app. |
| Final provider evaluation did not complete | Check the Groq console quota/reset state, then rerun the paced 166-message benchmark and verify overall >90% and Pidgin >80%. Do not use partial results. |

## Limits and mitigation

The provider quotas are sufficient for a small demo. Keep notes at 60 seconds or less, route deterministic messages to local rules, avoid bulk evaluation during the demo, pace provider requests, honor `retry-after`, and retain template fallback.

## Gate

No Day 10 plan, code, golden-set additions or prompts should be added until every blocker above is closed.

