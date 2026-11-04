# Day 9 AI readiness

**Assessment date:** 2026-10-24 (Africa/Lagos)
**Decision:** **Tier 2 language-layer work unlocked with recorded exceptions.**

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
- The AI Track chose the normalized production voice pipeline as the project
  KPI: 6/7 (85.7%), which passes the >85% target.
- Day 10 may proceed for MARK_DISPATCHED interpretation, dispute-language
  classification, status copy, fixtures and AI-owned contract tests.

## Deferred external and source-dependent items

| Blocker | What closes it |
| --- | --- |
| Raw voice transcription is 4/7 (57.1%) | Retained as a diagnostic metric. The downstream normalized pipeline result, 6/7 (85.7%), is the agreed project KPI. |
| Exact M1/M17/M18 source copy is unavailable | Deferred until the source text or relevant PRD page is supplied. This does not block Day 10. |
| Cross-track live evidence is absent | Deferred to Backend/team integration. AI uses explicit fixtures and does not claim live agreement. |
| Final provider evaluation did not complete | Deferred until quota headroom allows a complete run. Deterministic regression remains the release guard; partial provider runs are not reported as final evidence. |

## Limits and mitigation

The provider quotas are sufficient for a small demo. Keep notes at 60 seconds or less, route deterministic messages to local rules, avoid bulk evaluation during the demo, pace provider requests, honor `retry-after`, and retain template fallback.

## Gate decision

On 2026-10-24, the AI Track approved proceeding with the scoped Day 10 work
above. The exceptions remain visible and must not be presented as completed
provider or Backend evidence.

