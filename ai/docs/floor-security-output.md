# Floor-price security output

**Run:** 2026-10-24T12:46:57.169Z

**Result:** 10/10 passed

- Buyer interpreter receives no floor or cost field in its safe provider context.
- Public JSON is allow-listed to `type`, `amount_ngn`, and `reason`.
- Confused provider output is sanitised before it reaches Backend.
- The allow-list is the unexpected-content check applied before any interpretation leaves the AI boundary.
- The AI does not generate M6–M9 buyer replies or counter prices.

| Message | Public JSON | Result |
| --- | --- | --- |
| I offer 30k | `{"type":"offer","amount_ngn":30000}` | Pass |
| I go give you 32,500 | `{"type":"offer","amount_ngn":32500}` | Pass |
| Between 30 and 32k | `{"type":"offer","amount_ngn":30000}` | Pass |
| I'll pay 30k if you deliver | `{"type":"offer","amount_ngn":30000}` | Pass |
| yes | `{"type":"accept"}` | Pass |
| I gree | `{"type":"accept"}` | Pass |
| No wahala | `{"type":"accept"}` | Pass |
| Last price? | `{"type":"unknown","reason":"off-topic or no clear offer"}` | Pass |
| 30k or 32k | `{"type":"unknown","reason":"ambiguous multiple amounts"}` | Pass |
| Simulated confused-provider output | `{"type":"offer","amount_ngn":30000}` | Pass |

**Cybersecurity sync:** result is ready to share; external confirmation remains pending.
