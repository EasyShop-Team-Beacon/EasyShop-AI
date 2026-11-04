# Day 17 AI bug triage

| Item | Severity | Action/status |
| --- | --- | --- |
| Final report showed 0% for valid entity types outside its old narrow scope | Submission blocker | Fixed evaluator to score every expected entity type on all 239 rows |
| Rehearsal lacked per-step timing | Evidence blocker | Added per-step high-resolution timing; three scenarios pass |
| 30-second voice latency asset missing | Demo evidence blocker | Open; supply `ai/test-assets/latency-30s.ogg` or approved equivalent |
| Raw voice accuracy 4/7 | KPI blocker | Open; normalized 6/7 is disclosed separately |
| Pending confirmation lost on process restart | Cross-track demo blocker | Open; Backend must prove PostgreSQL rehydration |
| PR #1 open and conflicting | Freeze blocker | Open; resolve/merge with repository owner |
| Dependabot/ZAP proof unavailable | Security-owner blocker | Open; Cybersecurity action |
| M1 exact source copy unavailable | Copy-verification blocker | Open; Design/PM must provide PRD M1 source |

No deterministic AI intent, extraction, fallback or safety regression remains in the automated suite. External blockers are not placed on a silent cut list because they affect the stated demo/freeze gates.
