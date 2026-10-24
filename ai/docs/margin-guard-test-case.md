# PRD 17.9 Margin Guard acceptance case

**Run:** 2026-10-24 (Africa/Lagos)
**Automated command:** `npm run test:know-contracts`
**AI-half result:** Pass
**Live Backend sequence:** Pending external confirmation

| Step | Input/owner | Expected and observed AI output |
| --- | --- | --- |
| 1 | Seller: `I bought these shoes again at 34,000.` | `RECORD_COST_UPDATE`; `{"product_name":"shoes","new_cost_price":34000}` |
| 2 | AI | Reads back and waits for explicit Yes; no margin or suggestion calculated |
| 3 | Backend acceptance oracle | Old margin 33%; new margin 24%; exact target price N48,571; suggested price N48,000; margin at suggestion 29.2% |
| 4 | Backend M14 fixture | `Your current selling price is 45,000. Estimated gross margin has fallen from 33% to 24%. Would you like to update the price to 48,000?` |
| 5 | Seller: `Yes`, pending suggestion true | `APPROVE_PRICE_CHANGE`; `{"confirmation":true}` |
| 6 | Backend | Updates via `PUT /api/v1/products/:id`; not executed by AI tests |

The arithmetic is a test-only acceptance oracle. No production Margin Guard rule was added to the AI package. Backend must still confirm the triggers, half-up display, target/defaults, threshold, round-down rule, duplicate-warning suppression, and live update sequence.
