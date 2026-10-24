# Day 17 demo limits check

**Checked:** 2026-10-24 (Africa/Lagos)  
**Sources:** live Groq console recheck, `docs/limits.md`, and a successful API smoke test

| Resource | Free-plan limit | Demo readiness |
| --- | ---: | --- |
| Speech requests | 2,000/day; 20/minute | Ready; successful 481 ms audio smoke request |
| Speech audio | 7,200 seconds/hour; 28,800 seconds/day | Ready; a demo is far below the ceiling |
| Primary instruction model | 1,000 requests/day; 8,000 tokens/minute | Ready; successful 1,263 ms text smoke request |
| Fallback instruction model | 1,000 requests/day; 8,000 tokens/minute | Ready; configured and rule fallback tested |

Console activity observed during the final window was below 1% of daily request capacity. The key is valid for both text and audio. A simulated 429 honors retry guidance and then switches to deterministic rules/templates.

Text response evidence is below 5 seconds. The required 30-second voice asset is absent, so the `<10 s for a 30-second note` check is **not rerun**; only the short smoke sample at 481 ms is proven. Raw voice accuracy also remains below the PRD target, as recorded in `day17-final-accuracy.md`.
