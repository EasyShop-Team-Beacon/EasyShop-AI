# Day 17 AI security scan

**Checked:** 2026-10-24 (Africa/Lagos)

| Control | Evidence | Result |
| --- | --- | --- |
| Committed secrets | tracked-file pattern scan; local `.env` ignored | Pass |
| Dependency advisories | `npm audit --omit=dev` | Pass: 0 vulnerabilities |
| Model literals | executable-source scan | Pass: only `ai/config/models.js` |
| Raw database access | source/import scan; adapter boundary review | Pass: none |
| Seller isolation | queue/concurrency suite | Pass |
| Floor/cost leak | allow-list and 10/10 floor-security suite | Pass |
| Unexpected provider content | output sanitization tests | Pass |
| 429/provider down | retry/fallback tests | Pass |
| PII in AI logs | metadata-only logger review | Pass |

Dependabot's repository endpoint returned 404, so alert status is **unverified** (disabled or insufficient permission). ZAP requires a deployed web URL and is **external/pending**. These two infrastructure checks cannot be called clean from the AI-only repository and must be shared with Cybersecurity.
