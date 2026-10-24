# Day 14 AI integration run

**Checked:** 2026-10-24 (Africa/Lagos)
**Configured provider roles:** `openai/gpt-oss-20b`, `openai/gpt-oss-120b`, and `whisper-large-v3-turbo`, loaded from `config/models.js`; no provider call was made in these simulator runs.
**Observed failures:** none in the local AI runs.

| Run | AI path | Evidence | Result |
| --- | --- | --- | --- |
| English | LIST → SELL → KNOW | `test-day9-flow.js` | Pass |
| Nigerian Pidgin | LIST → SELL → KNOW | `test-day9-flow.js` | Pass |
| Mixed English/Pidgin | LIST → SELL → KNOW | `test-day9-flow.js` | Pass |
| Tier 2 first half | dispatch and dispute | `test-day10.js`; 23/23 data cases and 6/6 copy cases | Pass |
| Tier 2 second half | credit, debt, supplier, customer and reminder | `day13.test.js`; `test-day13.js`; 50/50 golden rows | Pass |

The tests use production AI code with deterministic Backend fixtures. They prove extraction, confirmation, safe replies and adapter payloads; they do **not** claim a live deployed Backend, WhatsApp, payment, delivery, or public-catalog run. Those cross-track runs remain externally owned.
