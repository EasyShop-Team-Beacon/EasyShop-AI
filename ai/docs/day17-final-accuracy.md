# Day 17 final accuracy

**Checked:** 2026-10-24 (Africa/Lagos)  
**Frozen set:** 239 messages (131 English, 108 Nigerian Pidgin)  
**Detailed evidence:** `evaluation-run-9-final.md`

| Measure | Day 16 | Day 17 | PRD target | Status |
| --- | ---: | ---: | ---: | --- |
| Overall intent | 100.0% | 100.0% | >90% | Pass |
| English intent | 100.0% | 100.0% | — | No regression |
| Pidgin intent | 100.0% | 100.0% | >80% | Pass |
| Priority/Tier 1 entity F1 | 100.0% | 100.0% | report | No regression |
| Query/status classification | 100.0% | 100.0% | report | Pass |
| AI-half task success | 100.0% | 100.0% | report | Pass |
| Raw voice transcription | 57.1% (4/7) | 57.1% (4/7) | >85% | **Fail/open** |
| Pipeline-normalized voice | 85.7% (6/7) | 85.7% (6/7) | downstream measure | Pass, not raw KPI |

All expected entity types were evaluated on the full set. Every type scored 100% F1 except `confirmation`, which scored 94.7% because of one additional safe confirmation field; no required value was missed. No intent, expected-entity or confidence-branch failure occurred.

These are deterministic frozen-build results. The live Groq smoke check passed separately for one text and one audio request, but a 239-message live-provider benchmark was not run and is not implied.
