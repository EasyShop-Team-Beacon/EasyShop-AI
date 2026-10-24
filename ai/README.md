# AI workspace

This directory contains EasyShop's AI-track configuration, evaluation assets,
documentation, and provider connectivity checks.

## Folders

- `config/` — central provider, model, threshold, and fallback configuration.
  Model identifiers must not appear elsewhere in the codebase.
- `prompts/` — prompt-engineering documentation and, from Day 3, reviewed prompt
  files owned by the AI Prompt Engineer.
- `golden-set/` — labelled English and Nigerian Pidgin evaluation examples and
  entity-format references. Labels require peer review before merging.
- `docs/` — AI pipeline, evaluation, provider policy, edge cases, and verified
  connection-test evidence.
- `test-assets/` — small, non-sensitive test inputs such as the approved audio
  clip used by the provider connection test.

## Current scope

Days 1–13 implement and test the LIST → SELL → KNOW and Tier 2 language layers.
Days 14–16 freeze feature scope, harden existing rules, run the 239-message
evaluation, verify load/security/fallback behaviour, and prepare the submission
pack. Backend still owns real order state, prices, calculations, payment,
delivery code, payout, dispute resolution, Products, photo/flyer processing and
WhatsApp integration. Frontend owns the public catalog and demo simulator UI.

Current deterministic result: 239/239 intent cases and 141/141 automated tests.
Raw representative voice accuracy and live cross-track/provider runs remain
explicit external/open gates; see `docs/day16-kpi-evidence-final.md`.

## Configuration rules

1. Import model and provider values from `config/models.js`.
2. Read `GROQ_API_KEY` from the environment; never hardcode or log it.
3. Treat every model response as untrusted input and validate it before use.
4. Never persist a business record without the downstream confirmation step.
5. Follow `docs/provider-policy.md` for retries, logging, and fallbacks.

## Contribution workflow

Use a focused feature branch, keep commits small, request review from the track
lead, and run the applicable checks before opening a pull request.
