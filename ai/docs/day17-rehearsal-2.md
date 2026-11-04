# Day 17 rehearsal 2 — SELL

**Run:** 2026-10-24 13:54 WAT  
**Environment:** local AI integration simulator with deterministic Backend bargain fixtures  
**Configuration source:** `ai/config/models.js`

| Scenario | First offer interpreted | Second offer interpreted | Slowest AI step |
| --- | --- | --- | ---: |
| English | Pass | Pass | 0.71 ms |
| Nigerian Pidgin | Pass | Pass | 0.04 ms |
| Mixed English/Pidgin | Pass | Pass | 0.02 ms |

The AI extracted only the buyer's stated amount. The fixture—not the AI—returned counter/accept decisions. Exact PRD 17.8 tests remain 5/5 and floor-security tests remain 10/10.

Live catalog, order creation, payment, M11/M12 transport, delivery-code generation and M13 are Backend/Frontend-owned and were not available in this repository. MARK_DISPATCHED and dispute language contracts pass automated tests, but this is not a live deployed SELL rehearsal.
