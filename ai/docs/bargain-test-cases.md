# PRD 17.8 worked test cases

**Run:** 2026-10-23T23:11:02.747Z
**Settings:** listed N35,000; floor N32,000; max counters 2.
**Result:** 5/5 cases reproduced exactly against the isolated PRD reference oracle.

The production AI code only produces the interpretation column. The test-only oracle reproduces Backend’s documented rule so the complete expected sequence can be checked without placing bargaining calculations in the AI runtime.

| Case | Buyer message | AI output | Expected Backend action | Result |
| ---: | --- | --- | --- | --- |
| 1 | I offer 30k | `{"type":"offer","amount_ngn":30000}` | `{"type":"counter","amount_ngn":32500}` | Pass |
| 2 | I offer 32k | `{"type":"offer","amount_ngn":32000}` | `{"type":"accept","amount_ngn":32000,"order_created":true}` | Pass |
| 3 | I offer 30k | `{"type":"offer","amount_ngn":30000}` | `{"type":"counter","amount_ngn":32500}` | Pass |
| 3 | I offer 31k | `{"type":"offer","amount_ngn":31000}` | `{"type":"counter","amount_ngn":32000}` | Pass |
| 4 | I offer 30k | `{"type":"offer","amount_ngn":30000}` | `{"type":"counter","amount_ngn":32500}` | Pass |
| 4 | I offer 31k | `{"type":"offer","amount_ngn":31000}` | `{"type":"counter","amount_ngn":32000}` | Pass |
| 4 | I offer 31,500 | `{"type":"offer","amount_ngn":31500}` | `{"type":"escalate"}` | Pass |
| 5 | I offer 40k | `{"type":"offer","amount_ngn":40000}` | `{"type":"accept","amount_ngn":35000,"order_created":true}` | Pass |

## Ownership verification

- AI receives raw buyer text plus safe context and returns only offer, accept, or unknown.
- Backend owns floor/max-counter access, `ceil500`, counter selection, M6–M9 delivery, escalation, and order creation.
- `BARGAIN_FIRST_STEP_PCT` and `BARGAIN_ROUND_UNIT` remain Backend configuration.
- Live Backend endpoint confirmation is an external integration gate and remains pending.
