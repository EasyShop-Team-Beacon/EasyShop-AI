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

Day 1 and Day 2 established the environment and evaluation foundation. Day 3
adds the LIST transcription, classification, extraction, validation,
confirmation, persistence-interface, caption, and fallback paths. Backend owns
the real Products, photo, flyer, and WhatsApp integrations.

## Configuration rules

1. Import model and provider values from `config/models.js`.
2. Read `GROQ_API_KEY` from the environment; never hardcode or log it.
3. Treat every model response as untrusted input and validate it before use.
4. Never persist a business record without the downstream confirmation step.
5. Follow `docs/provider-policy.md` for retries, logging, and fallbacks.

## Contribution workflow

Use a focused feature branch, keep commits small, request review from the track
lead, and run the applicable checks before opening a pull request.
