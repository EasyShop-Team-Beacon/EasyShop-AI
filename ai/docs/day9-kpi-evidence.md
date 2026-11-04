# Day 9 PRD 22.1 AI KPI evidence

**Prepared:** 2026-10-24 (Africa/Lagos)
**Rule:** a simulator or AI acceptance oracle proves the AI boundary only; it is not represented as a deployed Backend result.

| KPI | Target | Evidence | Status |
| --- | ---: | --- | --- |
| LIST → SELL → KNOW | 3/3 | `day9-flow-run.md`: EN, PG and mixed production-AI simulator runs passed; Backend operations used deterministic fixtures. | AI half pass; deployed cross-track run pending |
| NLU accuracy | >90% | The local outage baseline was 88.6%; Tier 1 intent accuracy was 100%. The paced live run did not complete and produced no valid final metric. | **Full combined target not proven** |
| Pidgin accuracy | >80% | Local outage baseline: 87.5%. The paced live run did not complete. | Local pass; live target not proven |
| Voice transcription success | >85% | `day9-transcription-results.md`: raw transcripts preserved downstream intent/entities in 4/7 cases (57.1%). Normalization recovered the full pipeline to 6/7, but that is not raw STT accuracy. | **Fail — 57.1% raw** |
| Bargain floor rule | 100% | `floor-security-output.md`: 10/10 boundary/security checks; AI never receives or emits floor/cost data to a buyer. | AI boundary pass; live Backend confirmation pending |
| PRD 17.8 cases | 100% | `bargain-test-cases.md`: AI interpretations correct and test oracle reproduced all 5/5 cases. | AI half pass; live Backend confirmation pending |
| PRD 17.9 Margin Guard | 100% | `margin-guard-test-case.md`: RECORD_COST_UPDATE and APPROVE_PRICE_CHANGE passed; Backend oracle reproduced 33% → 24% and N48,000. | AI half pass; live Backend confirmation pending |
| PRD 17.10 report | 100% | `report-test-case.md`: DAILY_REPORT classification and EN/PG M16 fixture passed. | AI half pass; live Backend calculation pending |

## Supporting evidence

- Tier 1 intent matrix: 20/20.
- Final Tier 1 fallback prompt tests: 60/60, three messages for each seller/buyer prompt.
- Combined seller golden set: 166 messages (94 English, 72 Pidgin), above the 100-message target.
- In-flight deduplication, per-seller serialisation and pending-flow isolation have automated tests.
- Model outage produces rule-based intent/entity results and template replies; unclear audio produces M18.
- Provider limits have comfortable demo headroom when bulk evaluations are not run during the demo.

## Milestone decision

Day 9 is **not yet fully signed off**. Raw voice transcription, the complete live-provider benchmark, exact M1/M17/M18 source copy, and live Backend/deployed confirmations remain open. The native-speaker review gate passes, and downstream voice recovery is documented separately. Under the stated PRD gate, Tier 2 implementation must not start until the remaining items pass.

