# Day 14 AI load test

**Workload:** 10 sellers, 50 stateless buyer/catalog interpretations, 70 operations total, paced at 2 operations/second.
**Command:** `npm run test:day14-load`

| Measure | Result |
| --- | ---: |
| Drops | 0 |
| Seller cross-talk | 0 |
| Duplicate saves | 0 |
| Local text p95 | 15.46 ms |
| Text target | <5,000 ms |

Result: **Pass for the AI component under deterministic local fixtures.** Voice latency was not rerun because no credential was available to the process. Fifty real catalog viewers and deployed end-to-end latency require Frontend/Backend infrastructure and remain external.
