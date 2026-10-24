# Day 16 final KPI evidence

| KPI | Final AI-side status |
| --- | --- |
| Overall/Pidgin NLU | Pass: 100%/100% deterministic on 239 rows |
| Floor guarantee | Pass: 10/10 AI boundary tests |
| PRD 17.8 | Pass: 5/5 exact oracle cases; live Backend still external |
| Margin Guard | AI contract passes; live Backend calculation external |
| Report | Classification/copy passes; live Backend figures external |
| Text p95 | Pass locally: 15.46 ms at specified paced AI workload |
| Voice | Raw 4/7 fails; normalized 6/7 passes pipeline threshold |

The track cannot honestly mark the raw-voice or live cross-track gates complete without new evidence.

## Days 17–18 final verification

| KPI | Final submission evidence |
| --- | --- |
| Overall/Pidgin NLU | 100%/100% deterministic on 239 frozen rows (run 9) |
| Entity F1 | 100% for every expected type except safe `confirmation` field at 94.7% |
| Floor guarantee | 10/10 AI boundary tests |
| PRD 17.8 worked cases | 5/5 exact oracle cases; live Backend remains external |
| Margin Guard | AI extraction/approval contract passes; live calculation external |
| Report correctness | Classification/copy passes; figures remain Backend-owned/external |
| Text performance | 23.24 ms slowest local rehearsal step; 1,263 ms live Groq smoke |
| Voice | Raw 4/7 (57.1%) fails; normalized 6/7 (85.7%) passes only the downstream measure |

Day 18 run 10 reproduced the same 239/239 deterministic result with no
production code, prompt or config change after Day 17 commit `21ac244`.

Final blockers: missing 30-second latency asset, lost in-memory pending state after process restart unless Backend rehydrates it, open/conflicting PR #1, unverified Dependabot/ZAP, and unavailable M1 source copy.
