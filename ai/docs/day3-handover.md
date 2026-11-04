# Day 3 AI Track handover

> Historical start-of-day handover. Its “missing at handover” column records the
> state before implementation and is superseded by `day3-review.md` for current
> completion status.

**Prepared:** 2026-10-22 (Africa/Lagos)  
**Baseline:** 60 reviewed messages; real Groq text and audio smoke tests pass.

| Day 3–4 deliverable | Ready | Missing at handover | Owner |
| --- | --- | --- | --- |
| `LIST_PRODUCT` prompt | Scaffold, required entities, examples, style guide and fallback rules | Production prompt, schema validation and golden-set tests | AI Prompt Engineer |
| `EDIT_PRODUCT` prompt | Scaffold, product-reference ambiguity examples and style guide | Production prompt, update-field schema and tests | AI Prompt Engineer |
| `ADD_STOCK` prompt | Scaffold, quantity/unit examples and confidence cases | Production prompt, product resolution and tests | AI Prompt Engineer |
| `CONFIRM` prompt | Scaffold, positive examples and explicit-confirmation pipeline rule | Production prompt and pending-state tests | AI Prompt Engineer + Backend |
| `DENY` prompt | Scaffold, negative examples and no-save rule | Production prompt and pending-state tests | AI Prompt Engineer + Backend |
| `UNKNOWN` prompt | Scaffold, three unclear examples and clarification behaviour | Production prompt, M18 copy and tests | AI Prompt Engineer |
| Intent classifier integration | Central model config, provider policy, golden set and test-harness reader/metrics | Model-call adapter, strict response validation and confidence output | AI/ML |
| Entity extraction | PRD 17.3 English/Pidgin formats and entity-labelled examples | Intent schemas, normalisers, missing-field validation and entity-F1 run | AI/ML |
| Rule-based fallback | Config flag/mode, provider failure policy and edge-case map | Intent-specific rules and approved response templates | AI/ML + AI Prompt Engineer |
| Confirmation and persistence handoff | Ten-stage pipeline and explicit-confirmation rule | Backend pending-state implementation, idempotency and persistence tests | Backend |
| Evaluation run | 60-message baseline, coverage matrix, metrics and cadence | Expand to 100+ reviewed messages and run Day 4 baseline | AI/ML |
| Provider readiness | Real text/audio results, retry logic, secret handling, and Groq data-handling review dated 2026-10-22 | Confirm the organization Data Controls/ZDR setting and obtain an explicit official or contractual answer on model-training use before sending production customer data | AI Track Lead |

## Start-of-Day-3 sequence

1. Implement and review the six intent prompts without changing the frozen model
   configuration.
2. Connect the classifier to `ai/test-intent.js` and validate strict JSON before
   scoring.
3. Add intent-specific entity schemas and rule-based fallback behaviour.
4. Expand the reviewed golden set from 60 to 100+ messages.
5. Run intent accuracy and entity F1, log failures, and add every confirmed
   failure to the regression set.
6. Coordinate Backend confirmation-state and persistence integration.

## Open dependencies and blockers

- Backend must fill and verify the Meta WhatsApp, Cloudinary, and Render sections
  in `docs/limits.md`; AI Track must not invent those values.
- The final Groq summary and Backend blocker must be posted to the team WhatsApp
  group after action-time approval.
- Before a pilot, confirm the organization Data Controls/ZDR setting and obtain
  an explicit official or contractual answer on model-training use; Groq's
  reviewed data page does not state a separate training commitment.
