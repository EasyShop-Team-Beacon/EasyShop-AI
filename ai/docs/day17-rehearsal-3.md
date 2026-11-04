# Day 17 rehearsal 3 — KNOW and Tier 2

**Run:** 2026-10-24 13:54 WAT  
**Environment:** local AI integration simulator with deterministic Backend fixtures  
**Configuration source:** `ai/config/models.js`

| Scenario | DAILY_REPORT/M16 | Cost update/read-back/approval | Slowest AI step |
| --- | --- | --- | ---: |
| English | Pass | Pass | 1.96 ms |
| Nigerian Pidgin | Pass | Pass | 0.76 ms |
| Mixed English/Pidgin | Pass | Pass | 0.34 ms |

Report figures and the price suggestion came only from Backend fixtures; the AI classified, extracted, confirmed and rendered approved copy. Tier 2 automated coverage passed for credit sales, debt payment, supplier purchase, customer query/history, reminder pause, dispatch and dispute reporting.

Live Backend calculations and persistence were not exercised. The AI-side result passed; deployed end-to-end proof remains external.
