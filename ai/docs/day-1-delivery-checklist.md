# Day 1 AI Track delivery checklist

**Prepared:** 2026-10-22

**Branch:** `feat/day-1-ai-foundation`

This checklist tracks every instruction in the supplied Day 1 brief. A checked
box means the work has evidence in this repository. Human approval and external
sharing remain unchecked until those actions actually happen.

## English golden set and entity formats

- [x] Created `ai/golden-set/english-messages.csv` with the required six columns.
- [x] Added exactly 36 Nigerian-English messages with IDs `EN-001`–`EN-036`.
- [x] Covered all 28 PRD 17.2 intent labels at least once.
- [x] Added extra `LIST_PRODUCT`, `EDIT_PRODUCT`, `ADD_STOCK`, `CONFIRM`, and
  `DENY` examples for Days 3–4.
- [x] Included exactly two deliberately unclear `UNKNOWN` messages.
- [x] Marked `EN-036` as the likely 0.70–0.89 confidence example.
- [x] Varied prices across `45k`, `₦45,000`, `45,000 naira`, and
  `forty-five thousand` patterns.
- [x] Varied quantities across `10 pairs`, `ten`, and `10` patterns.
- [x] Validated every entity cell as JSON and cross-checked labels against the
  requested action.
- [x] Created `ai/golden-set/english-entity-formats.md` with all required price,
  quantity, and Africa/Lagos due-date rules, including bare `45` → `₦45,000`
  read-back and the missing-credit-date question.
- [x] Completed a structured review of all 24 Pidgin labels and entities in
  `ai/docs/pidgin-label-review.md`; no corrections were found.
- [x] No correction was applied directly to the Pidgin file during review.
- [x] Final AI Track review/sign-off recorded on 2026-10-22.
- [x] Files committed and shared remotely on 2026-10-22.

## Prompt style guide and Pidgin materials

- [x] Created `ai/prompts/STYLE-GUIDE.md` as a framework rather than production
  prompts.
- [x] Included all nine required sections: Purpose, Output format, Language,
  Confirmation, Fallback, Tone, Forbidden content, Naming, and Review gate.
- [x] Added the Day 3 schema, language-trigger, fallback, and prompt-test
  placeholders.
- [x] Created `ai/golden-set/pidgin-messages.csv` with the required columns and
  exactly 24 messages, IDs `PG-001`–`PG-024`.
- [x] Included the required Pidgin patterns: `How market be?`, `I don sell…`,
  `X don pay`, `Wetin remain?`, `lowest price na…`, and `update am`.
- [x] Included five code-switching examples, exceeding the minimum of four.
- [x] Included one Pidgin `UNKNOWN` example.
- [x] Marked `PG-024` as the likely 0.70–0.89 confidence example.
- [x] Confirmed the combined 60-message set contains every intent at least
  twice.
- [x] Created `ai/golden-set/pidgin-phrases.md` with intent triggers for all 28
  intents, numbers and money examples, and politeness markers.
- [x] Added the exact native-speaker rule to both `STYLE-GUIDE.md` and
  `ai/prompts/README.md`.
- [x] Native Nigerian Pidgin speaker read the phrase list and all 24 messages
  aloud and confirmed the tone on 2026-10-22.
- [x] Final AI Track review/sign-off recorded on 2026-10-22.
- [x] Files committed and shared remotely on 2026-10-22.

## Pipeline, evaluation, edge cases, and connection test

- [x] Created the concise `ai/docs/pipeline.md`.
- [x] Documented all ten PRD 17.1 stages with a one-line description, owner,
  and failure path.
- [x] Added the full confidence branch: `≥0.90`, `0.70–0.89`, and `<0.70`.
- [x] Stated that explicit confirmation is mandatory at every confidence level.
- [x] Added a Backend → AI → Backend text handoff diagram.
- [x] Created `ai/docs/evaluation-plan.md` with the 100+ target, all three
  metrics, Days 4/8/11/14/17 cadence, failure analysis, quota tracking, and PRD
  acceptance targets.
- [x] Created `ai/docs/edge-cases.md` with all 16 required situations and blank
  `Tested?` cells.
- [x] Added a failure-mode map for rules/templates, clarification, and blocked
  actions.
- [x] Created `ai/test-connection.js` with the OpenAI-compatible SDK, configured
  base URL, environment-only API key, and config-only model names.
- [x] Added a 2.8955-second OGG/Opus sample at
  `ai/test-assets/connection-sample.ogg`.
- [x] Implemented the text request, audio transcription, model/latency/raw
  response logging, 429 guidance, and malformed-request fallback demonstration.
- [x] Ran the connection test successfully against Groq on 2026-10-22 and
  recorded the evidence in `ai/docs/connection-test-output.md` without secrets.
- [x] Declared the SDK dependency in `package.json` and locked the installed
  dependency tree in `package-lock.json`; package audit reported zero
  vulnerabilities.
- [x] `npm run check` passes.
- [x] `npm test` passes all four tests.
- [x] Secret scan found no Groq API key in tracked/project files outside ignored
  environment files.
- [x] Code scan found no model ID literal in JavaScript outside
  `ai/config/models.js`.
- [x] Final AI Track review/sign-off recorded on 2026-10-22.
- [x] Files committed and shared remotely on 2026-10-22.

## Validation summary

| Check | Result |
| --- | --- |
| English rows | 36 |
| Pidgin rows | 24 |
| Combined rows | 60 |
| All 28 intents at least twice across both files | Pass |
| English `UNKNOWN` rows | 2 |
| Pidgin `UNKNOWN` rows | 1 |
| Code-switching rows | 5 |
| English medium-confidence candidate | `EN-036` |
| Pidgin medium-confidence candidate | `PG-024` |
| Style-guide sections | 9 |
| Pipeline stages | 10 |
| Edge cases | 16 |
| Audio duration | 2.8955 seconds |
| Code checks and tests | Pass |
| Potential exposed Groq keys | 0 |

## Completion status

All Day 1 AI Track delivery gates in this checklist are complete. Backend still
owns the pending Meta WhatsApp, Cloudinary, and Render entries in
`docs/limits.md`.
