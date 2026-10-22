# AI edge-case checklist

`Tested?` remains empty until an end-to-end test has produced evidence.

| Situation | Expected behaviour | Owner | Tested? |
| --- | --- | --- | --- |
| Duplicate WhatsApp message ID | Return the earlier result or ignore the duplicate; never create a second record. | Backend |  |
| Transcription fails or unclear audio | Ask the seller to repeat, send a clearer voice note, or type the message. | AI/ML |  |
| Model provider unavailable | Use the configured rule-based parser and approved response templates. | AI/ML |  |
| Product name matches several products | Ask the seller which matching product they mean. | AI/ML |  |
| Product not found | Say the product cannot be found and offer the listing flow; do not invent a match. | Backend |  |
| Quantity exceeds available stock | Block the action and report the available quantity. | Backend |  |
| Amount missing, zero, or negative | Ask for a positive amount; do not continue to confirmation. | AI/ML |  |
| Cost price higher than selling price on a listing | Warn the seller and ask them to correct or explicitly review the values before confirmation. | Backend |  |
| Floor price above selling price | Reject the floor price and ask for a value at or below the selling price. | Backend |  |
| "Yes" with nothing pending, or a stale state | Do not save anything; tell the seller there is no current item to confirm. | Backend |  |
| Voice note longer than 60 seconds | Block model submission and ask for a voice note of 60 seconds or less, or typed text. | Backend |  |
| Photo missing on listing | Ask for the required photo before the listing can be completed. | Backend |  |
| Payment fails | Keep the order unpaid and provide a safe retry path; never mark payment successful. | Backend |  |
| Wrong delivery code | Block fulfilment and ask for the correct delivery code. | Backend |  |
| Reservation expired before payment | Block payment against the expired reservation and ask the buyer to start again. | Backend |  |
| Buyer message about anything but the negotiation | Do not treat it as an offer; use the approved off-topic or seller-handover response. | AI/ML |  |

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
| Photo missing on listing | Ask a clarifying question |
| Payment fails | Block action |
| Wrong delivery code | Block action |
| Reservation expired before payment | Block action |
| Buyer message about anything but the negotiation | Fall back to an approved template |
