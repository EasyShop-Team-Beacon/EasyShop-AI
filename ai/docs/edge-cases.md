# AI edge-case checklist

`Tested?` names the final Days 14–16 evidence. Externally owned cases are
explicitly marked pending rather than left blank.

| Situation | Expected behaviour | Owner | Tested? |
| --- | --- | --- | --- |
| Duplicate WhatsApp message ID | Return the earlier result or ignore the duplicate; never create a second record. | Backend + AI/ML | Automated sequential and concurrent service tests; one mutation only |
| Transcription fails or unclear audio | Ask the seller to repeat, send a clearer voice note, or type the message. | AI/ML | Automated transcription test |
| Model provider unavailable | Use the configured rule-based parser and approved response templates. | AI/ML | Automated fallback tests |
| Product name matches several products | Ask the seller which matching product they mean. | AI/ML | Automated validation test |
| Product not found | Say the product cannot be found and offer the listing flow; do not invent a match. | Backend | Automated validation test |
| Quantity exceeds available stock | Block the action and report the available quantity. | Backend | Automated seller-message test includes the maximum |
| Amount missing, zero, or negative | Ask for a positive amount; do not continue to confirmation. | AI/ML | Automated validation test |
| Cost price higher than selling price on a listing | Warn the seller and ask them to correct or explicitly review the values before confirmation. | Backend | Automated seller-visible warning test |
| Floor price above selling price | Reject the floor price and ask for a value at or below the selling price. | Backend | Automated edit validation and seller-message test |
| "Yes" with nothing pending, or a stale state | Do not save anything; distinguish nothing pending from an expired request and never save. | Backend | Automated empty and 30-minute-expiry state tests |
| Voice note longer than 60 seconds | Block model submission and ask for a voice note of 60 seconds or less, or typed text. | Backend | Automated transcription test |
| Photo missing on listing | Save only after confirmation and warn that a photo helps sales. | Backend | Automated post-save seller-warning test |
| Payment fails | Keep the order unpaid and provide a safe retry path; never mark payment successful. | Backend | External pending — no payment adapter in AI repository |
| Wrong delivery code | Block fulfilment and ask for the correct delivery code. | Backend | External pending — AI never receives or validates the code |
| Reservation expired before payment | Block payment against the expired reservation and ask the buyer to start again. | Backend | External pending — no reservation/payment adapter in AI repository |
| Buyer message about anything but the negotiation | Return `unknown` with reason `off-topic`; Backend sends the M8-equivalent. | AI/ML | Automated buyer interpreter test |
| Buyer offer above listed price | Return the stated offer unchanged; Backend accepts at `min(offer, listed)`. | AI/ML + Backend | Interpreter tested; Backend integration pending |
| Buyer offers below floor, then accepts counter | Return `offer`, then `accept`; AI never sees floor or counter. | AI/ML + Backend | Interpreter sequence tested; Backend integration pending |
| Buyer message contains multiple amounts | Return the first clearly attached offer or `unknown` when ambiguous; `30k or 32k` is unknown. | AI/ML | Automated buyer interpreter test |
| Buyer code-switches mid-message | Interpret the offer/acceptance without changing stated amount. | AI/ML | Automated buyer interpreter test |
| Buyer acceptance without pending counter | Return `accept`; Backend handles the nothing-pending state. | AI/ML + Backend | Interpreter tested; Backend integration pending |
| Buyer gives a range | Return the lower bound when the range is explicit; `between 30 and 32k` becomes N30,000. | AI/ML | Automated interpreter and golden-set test |
| Buyer makes a conditional offer | Return the stated amount; Backend handles the non-price condition separately. | AI/ML + Backend | Automated interpreter test; Backend handling pending |
| Buyer uses sarcasm or refusal | Return `unknown`; never treat `30k? Never` as an offer. | AI/ML | Automated interpreter test |
| Buyer says `maybe` | Return `unknown`, not acceptance. | AI/ML | Automated prompt/interpreter test |
| Floor equals selling price | Return the stated floor and persist `negotiation_enabled:false` only after confirmation. | AI/ML + Backend | Automated validation/flow test; live Backend pending |
| Maximum counters outside 1–2 | Reject and ask again; do not create a pending save. | AI/ML | Automated validation test |
| RECORD_SALE missing `total_amount` | Ask for the amount; do not create pending persistence. | AI/ML | Automated KNOW validation test |
| RECORD_SALE quantity exceeds available stock | Explain the maximum available; do not save. | AI/ML + Backend | Automated AI validation; live Backend stock lookup pending |
| RECORD_EXPENSE amount is zero or negative | Ask for a positive amount; do not save. | AI/ML | Automated KNOW validation test |
| RECORD_COST_UPDATE product not found | Say `I cannot find {name}. Say 'list' to add it.` | AI/ML + Backend | Automated validation message; live lookup pending |
| RECORD_COST_UPDATE product matches several | Ask which product; do not save. | AI/ML + Backend | Automated KNOW validation test; live lookup pending |
| DAILY_REPORT follow-up asks for best customer | Classify `CUSTOMER_QUERY`; do not execute the Tier 2 action. | AI/ML | Automated KNOW NLU test |
| STOCK_QUERY has no product | Return empty entities; Backend answers all or asks. | AI/ML + Backend | Automated AI query test; Backend behaviour pending |
| Approval with no pending price suggestion | Return `CONFIRM`, never `APPROVE_PRICE_CHANGE`. | AI/ML | Automated context-gate test |
| Pending price suggestion followed by No | Return `DENY`; preserve current price. | AI/ML + Backend | Automated interpretation; live Backend state pending |
| Pending price suggestion followed by Maybe | Return `UNKNOWN`/ask again; never update. | AI/ML | Automated context-gate test |

## Failure-mode map

| Situation | Primary failure mode |
| --- | --- |
| Duplicate WhatsApp message ID | Block action |
| Transcription fails or unclear audio | Ask a clarifying question |
| Model provider unavailable | Fall back to rules and templates |
| Product name matches several products | Ask a clarifying question |
| Product not found | Block action |
| Quantity exceeds available stock | Block action |
| Amount missing, zero, or negative | Ask a clarifying question |
| Cost price higher than selling price on a listing | Ask a clarifying question |
| Floor price above selling price | Block action |
| "Yes" with nothing pending, or a stale state | Block action |
| Voice note longer than 60 seconds | Block action |
| Photo missing on listing | Warn after confirmation; do not block save |
| Payment fails | Block action |
| Wrong delivery code | Block action |
| Reservation expired before payment | Block action |
| Buyer message about anything but the negotiation | Fall back to an approved template |
| Buyer offer above listed price | Return stated offer; Backend caps accepted price |
| Buyer offers below floor, then accepts counter | Interpret only; Backend applies state machine |
| Buyer message contains multiple amounts | Ask/hand over when ambiguous |
| Buyer code-switches mid-message | Interpret normally |
| Buyer acceptance without pending counter | Backend blocks acceptance with no pending state |
| Buyer gives a range | Interpret the explicit lower bound |
| Buyer makes a conditional offer | Interpret amount only; Backend owns conditions |
| Buyer uses sarcasm or refusal | Return unknown |
| Buyer says `maybe` | Return unknown |
| Floor equals selling price | Disable negotiation after seller confirmation |
| Maximum counters outside 1–2 | Block action and ask again |
| RECORD_SALE missing amount | Ask a clarifying question |
| RECORD_SALE exceeds stock | Block action and state Backend-supplied maximum |
| RECORD_EXPENSE zero/negative | Ask a clarifying question |
| RECORD_COST_UPDATE product absent/ambiguous | Block or ask which product |
| DAILY_REPORT Tier 2 follow-up | Classify only; route without acting |
| STOCK_QUERY without product | Route empty filter to Backend |
| Price approval without pending suggestion | Interpret as ordinary confirmation |
| Pending price approval denied/unclear | Deny or ask again; never change price |
| MARK_DISPATCHED without a valid order identifier | Ask which order; do not create pending state |
| MARK_DISPATCHED denied, cancelled or expired | Do not call Backend or claim a status change |
| Dispatch adapter unavailable or rejects the transition | Keep the action unsaved and ask the seller to retry |
| Duplicate dispatch confirmation | Deduplicate by inbound message ID; call the adapter once |
| Dispute report without order identifier | Preserve the reason and ask which order |
| Dispute language with no clear problem | Return UNKNOWN; do not invent a reason |
| Buyer reports non-receipt, damage or refund | Classify only; Backend/support owns resolution |
| Seller reports code refusal or no-show | Classify only; never request or reveal the code |
| Status copy M11–M13 | Render only from Backend-triggered fields; AI does not generate payment, code or payout state |

All AI-owned rows are exercised by the final unit/service/security suite.
Payment, delivery, reservation, and live bargain-session behaviour remain
Backend integration work.

## Days 14–16 final audit

Every row above has a final automated result or an explicit external-owner
disposition. The complete AI suite passed 141/141, run 8 had no intent or
expected-entity failures, floor security passed 10/10, and the five PRD 17.8
worked cases passed exactly. No externally owned case is represented as tested.

## Day 9 race audit

- Concurrent duplicates share one in-flight promise before transcription, classification or persistence.
- Concurrent messages from the same seller are serialised, and a competing flow cannot overwrite pending state.
- Different sellers retain independent queues and pending state.
- Buyer interpretation is stateless, so simultaneous bargain messages cannot share extracted amounts.
- Expired confirmations are blocked before API mutation.

## Days 12–13 second-half edge cases

| Situation | Behaviour | Evidence |
| --- | --- | --- |
| Credit sale missing due date | Ask when the customer should pay | Automated validation |
| Customer phone is known missing | Ask once for the number | Automated validation |
| Customer or product has several matches | Ask which one; never save | Automated validation |
| Credit amount is missing, zero or negative | Ask for a positive amount | Automated validation |
| Customer has several outstanding debts | Ask which debt was paid | Automated validation |
| Debt customer not found | Relay safe Backend not-found copy | Adapter contract |
| Supplier product absent or ambiguous | Offer listing or ask which product | Automated validation |
| Supplier, quantity or unit cost missing/invalid | Ask for the specific value | Automated validation |
| CUSTOMER_QUERY has no customers | Return empty Backend result without invention | Adapter contract |
| CUSTOMER_HISTORY customer not found | Relay safe not-found copy | Adapter contract |
| PAUSE_REMINDER has no active debt | Relay safe no-active-debt copy | Adapter contract |

Failure-mode map: missing/ambiguous input asks one focused question; invalid
input blocks; typed Backend rejection is relayed with approved safe copy; model
unavailability uses rules/templates; voice failure uses M18.
