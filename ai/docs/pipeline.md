# EasyShop AI pipeline

The pipeline converts one WhatsApp seller message into a validated proposal,
then asks for explicit confirmation before Backend persists anything.

| Stage | One-line description | Owner | Failure path |
| --- | --- | --- | --- |
| Receive | Accept the WhatsApp message, metadata, and message ID. | Backend | Reject invalid payloads; ignore an already-processed message ID. |
| Preprocess | Normalise supported text or prepare the audio attachment without changing its meaning. | Backend | Ask for a supported text or voice input; do not call the model with unusable data. |
| Transcribe | Convert a valid voice note into text using the configured speech model. | AI/ML | Ask the seller to repeat, send a clearer voice note, or type the message. |
| Detect language | Identify English, Nigerian Pidgin, or code-switching. | AI/ML | Preserve the text and use bilingual handling; ask for clarification if language remains unclear. |
| Classify intent | Choose one PRD 17.2 intent and return a confidence score. | AI/ML | Use rule-based triggers; otherwise return `UNKNOWN` and ask what the seller wants to do. |
| Extract entities | Parse the product, people, amounts, quantities, dates, and other intent fields. | AI/ML | Return missing or ambiguous fields; never invent a value. |
| Validate | Check schema, field ranges, context, business rules, and confidence. | AI/ML | Follow the confidence branch below and block invalid values. |
| Confirm | Read the proposed record back in the seller's language and wait for `CONFIRM` or `DENY`. | Backend | Keep the proposal pending; stale, absent, or denied proposals are not saved. |
| Persist | Save the confirmed record through the owning Backend service. | Backend | Return a safe failure message and retain idempotency; never claim an unsuccessful save worked. |
| Respond | Send the approved English or Pidgin success, clarification, or failure copy. | Backend | Use an approved fallback template so the seller receives a clear next step. |

## Confidence branch at Validate

- **≥0.90:** read the interpretation back and ask for confirmation.
- **0.70–0.89:** ask one clarifying question, update the interpretation, then
  read it back and ask for confirmation.
- **<0.70:** use M18 to ask the seller to repeat, rephrase, or type the message.
- **Every confidence level:** a business record requires explicit confirmation
  before Persist. Confidence never replaces confirmation.

## Handoff diagram

```text
WhatsApp seller
      |
      v
Backend: Receive -> Preprocess
      |
      | message text or prepared audio + minimum context
      v
AI: Transcribe -> Detect language -> Classify intent -> Extract entities -> Validate
      |
      | structured proposal, confidence, missing/ambiguous fields
      v
Backend: Confirm -> Persist -> Respond
      |
      v
WhatsApp seller
```
