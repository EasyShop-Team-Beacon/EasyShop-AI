# Day 17 rehearsal 1 — LIST

**Run:** 2026-10-24 13:54 WAT  
**Environment:** local AI integration simulator with deterministic Backend fixtures  
**Configuration source:** `ai/config/models.js`

| Scenario | Language | Extract/read-back | Explicit confirmation/save | Slowest AI step |
| --- | --- | --- | --- | ---: |
| 1 | English | Pass | Pass | 23.24 ms |
| 2 | Nigerian Pidgin | Pass | Pass | 0.41 ms |
| 3 | Mixed English/Pidgin | Pass | Pass | 0.15 ms |

The flow extracted the product, selling price, cost and stock, produced the M2 read-back, and did not call the save adapter until explicit confirmation. M3/M5 fixture output remained available after save. Text latency passed the 5,000 ms target.

This is AI-side rehearsal evidence, not a claim that live WhatsApp, image upload, deployed persistence or catalog rendering ran.
