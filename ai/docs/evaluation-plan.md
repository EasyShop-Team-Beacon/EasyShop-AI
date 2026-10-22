# AI evaluation plan

## Golden set

- Grow the combined English and Nigerian Pidgin golden set to **100+ messages**.
- Current reviewed baseline: **60 messages** (36 English and 24 Nigerian
  Pidgin). Expand the reviewed set to **100+ by Day 4**.
- Keep stable IDs, reviewed labels, valid JSON entities, language, and notes.
- Add every confirmed production failure to the set after correcting its label
  and expected entities.
- Use `../golden-set/coverage-matrix.md` for the current per-intent English and
  Pidgin counts.

## Metrics

| Metric | Definition |
| --- | --- |
| Intent accuracy | Correct intent predictions divided by all evaluated messages. |
| Entity F1 | Micro-averaged precision and recall over expected entity keys and normalised values. |
| End-to-end task success | Messages that reach the correct confirmed outcome divided by attempted tasks. |

Report English, Nigerian Pidgin, code-switching, and combined results. Keep the
test set version, configuration version, and run date with each result.

## Cadence

Run the full available golden set on **Days 4, 8, 11, 14, and 17**. Run a
focused regression set after every prompt, model-configuration, parser, or
fallback change.

## Failure analysis

For every misclassification or entity error, record the message ID, expected
result, actual result, confidence, failure reason, and corrective action. Add a
new reviewed example when the existing golden set does not cover the failure.
Do not change a correct label merely to match model output.

## Quota tracking

Check Groq usage daily against `/docs/limits.md`. Record requests, tokens, audio
seconds, 429 responses, retries, and fallback activations. Stop non-essential
evaluation before it can interrupt seller-facing traffic.

## Acceptance targets

| Area | PRD 22.1 target |
| --- | ---: |
| Overall NLU | >90% |
| Nigerian Pidgin | >80% |
| Voice transcription | >85% |

An evaluation passes only when the calculation uses the reviewed golden set and
all three target areas meet their thresholds. End-to-end success is reported
alongside these targets even when the PRD does not assign it a separate numeric
threshold.
