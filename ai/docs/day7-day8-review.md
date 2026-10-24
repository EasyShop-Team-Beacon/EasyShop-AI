# Days 7–8 AI Track review

**Review date:** 2026-10-24 (Africa/Lagos)

| Deliverable | Status | Evidence / blocker |
| --- | --- | --- |
| KNOW AI↔Backend contract | AI side complete; external acknowledgement pending | `backend-know-interface.md` |
| `RECORD_SALE` extraction and confirmation | Complete locally | Unit/service tests; missing amount and stock-exceeded covered |
| `RECORD_EXPENSE` extraction and confirmation | Complete locally | Positive, zero, negative, optional item covered |
| `RECORD_COST_UPDATE` extraction and confirmation | Complete locally | Exact PRD input, quantity, ambiguity and not-found covered |
| `DAILY_REPORT` and `STOCK_QUERY` | Complete locally | Query path requires no confirmation/save; Backend data only |
| `APPROVE_PRICE_CHANGE` | Complete locally | Pending context required; no-pending Yes remains `CONFIRM` |
| Six KNOW prompts | Complete; review gate approved | JSON-only output contract; three tests each |
| M14 copy EN/PG | Exact and tested | Current price, old/new margin, suggested price |
| M16 copy EN/PG | Exact and tested | Correct order; Backend values only; optional warning |
| M17/M18 | Present and unchanged | Approved fallback copy in `messages.js` |
| Report readability | Pass for base M16 | Short, ordered, readable under 30 seconds |
| PRD 17.10 expense-line copy | Blocked on Backend/Design | Exact M16 lacks Expenses/After expenses placeholders |
| Golden set | Complete structurally | 166 total: 94 English, 72 Pidgin; 58 KNOW rows |
| Pidgin KNOW coverage | Complete and approved | 18 rows; code-switching, UNKNOWN, low-confidence candidate; read aloud 2026-10-24 |
| PRD 17.9 AI half | Pass locally | Exact extraction + pending approval + test-only arithmetic oracle |
| PRD 17.9 live Backend sequence | External blocker | Backend must confirm triggers, arithmetic and update |
| PRD 17.10 AI half | Pass locally | Exact classification and Backend-filled M16 fixture |
| PRD 17.10 live calculation | External blocker | Backend endpoint/test-data verification pending |
| Evaluation run 4 final | Complete fallback baseline; live provider blocked | 166 rows; KNOW entity F1 100%; KNOW AI-half success 100%; overall fallback 83.1%; Pidgin fallback 81.9%. Full live run stopped after about 40 minutes of sustained 429s, with no partial results saved. |
| Prompt tests | 18/18 functional pass | Outputs are fallback/context-rule evidence; live provider evidence is pending quota headroom |
| Latency/quota | Recorded with alert | Live text check 18,279 ms under rate limiting; voice 506 ms |
| Edge cases/failure map | Complete locally | KNOW rows added and automated |
| Day 9 plan | Complete | Tier 1 rehearsal scope and blockers recorded |
| Native-speaker gate | Pass | Six prompts, KNOW phrases, PG-KNOW-001–018 and seller copy approved aloud on 2026-10-24 |
| Secrets | Pass | No key printed or added; `.env` remains ignored/untracked |

The AI half is functionally implemented, its scoped KNOW cases pass locally, and the native-speaker gate is complete. Do not claim the combined Day 8 checkpoint or the PRD-wide NLU target fully complete until a clean live-provider evaluation and the two Backend verifications are recorded.
