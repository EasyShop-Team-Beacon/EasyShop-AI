# Day 18 final accuracy

**Detailed run:** `evaluation-run-10-final.md`

**Frozen examples:** 239

| Metric | Day 17 | Day 18 | PRD target | Result |
| --- | ---: | ---: | ---: | --- |
| Overall intent | 100.0% | 100.0% | >90% | Pass |
| English intent | 100.0% | 100.0% | — | No regression |
| Pidgin intent | 100.0% | 100.0% | >80% | Pass |
| Priority/Tier 1 entity F1 | 100.0% | 100.0% | report | Pass |
| Query/status classification | 100.0% | 100.0% | report | Pass |
| AI-half task success | 100.0% | 100.0% | report | Pass |
| Raw voice transcription | 57.1% | 57.1% | >85% | **Fail/open** |
| Pipeline-normalized voice | 85.7% | 85.7% | separate measure | Pass |

Every full-set entity type is 100% F1 except the safe `confirmation` field at 94.7%. There are no missed expected confirmation values. Run 10 is deterministic fallback evidence; it is not mislabeled as a full live-provider evaluation.
