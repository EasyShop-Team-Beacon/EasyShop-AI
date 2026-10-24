# Evaluation run 8 milestone

**Checked:** 2026-10-24 (Africa/Lagos)
**Dataset:** 239 reviewed English/Pidgin rows
**Mode:** complete deterministic fallback baseline; zero provider calls

| Metric | Result | Target | Status |
| --- | ---: | ---: | --- |
| Overall intent accuracy | 100.0% | >90% | Pass |
| English intent accuracy | 100.0% | Report | Pass |
| Pidgin intent accuracy | 100.0% | >80% | Pass |
| Priority/buyer entity F1 | 100.0% | Report | Pass |
| Query/status classification | 100.0% | 100% worked cases | Pass |
| Day 3–4 task success | 100.0% | Report | Pass |
| Tier 1 AI-half task success | 100.0% | 100% milestone | Pass |
| Raw representative voice intent/entity preservation | 4/7 (57.1%) | >85% | **Fail** |
| Pipeline-normalized voice preservation | 6/7 (85.7%) | >85% | Pass |

Full per-intent, per-entity and failure details are in `evaluation-run-8-final.md`. This is an outage/fallback benchmark, not a live-provider benchmark.

Coverage is 131 English and 108 Nigerian Pidgin messages, 239 combined. Every
intent/language count is recorded in the `Golden-set coverage by intent and
language` table in `evaluation-run-8-final.md`; no intent or expected-entity
failure remains.
