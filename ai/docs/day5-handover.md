# Day 5–6 SELL handover

**Prepared:** 2026-10-23 (Africa/Lagos)

## Ready from AI

- Central provider/model configuration, confidence bands, 429 backoff and
  rule/template fallback.
- Text and voice entry points, language detection, structured intent/entity
  output, validation, read-back and explicit-confirmation state.
- LIST_PRODUCT, EDIT_PRODUCT, ADD_STOCK, CONFIRM, DENY and CANCEL foundations.
- A 72-message English/Pidgin regression set and repeatable evaluation harness.
- Data-bound response templates: generated wording cannot choose or change
  price, quantity, cost, floor price or catalogue link.
- Backend candidate contract for create/edit/stock/photo/flyer operations.

## Required for SELL

| Work | Owner | Dependency/status |
| --- | --- | --- |
| Interpret buyer offers in English and Nigerian Pidgin | AI | Build and label Day 5 examples |
| Implement `SET_FLOOR_PRICE` extraction and validation | AI | Never reveal floor; price decisions stay in code |
| Bargain response policy and Margin Guard | AI + Product | Needs approved PRD rules and copy |
| Buyer/seller conversation state and idempotency | Backend | Needs authenticated webhook contract |
| Real product lookup and multi-match selection | Backend | Candidate interface awaiting sign-off |
| Live Products/photo/flyer integration | Backend + Frontend | Day 4 external blocker |
| New Pidgin copy review | Native speaker | Required before every commit |

## Day 5 safety gates

Every offer decision must be deterministic code using the saved selling price,
floor price and policy. A model may extract an offer and rewrite approved tone;
it must never choose a price, expose cost/floor values, or persist without the
required confirmation. Add new failures to the golden set and rerun evaluation.

