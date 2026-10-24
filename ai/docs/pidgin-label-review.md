# Pidgin golden-set label review

## Structured cross-check

- File reviewed: `ai/golden-set/pidgin-messages.csv`
- Rows reviewed: 24 (`PG-001` through `PG-024`)
- Intent reference: PRD 17.2 intent list supplied in the Day 1 task
- Entity reference: PRD 17.3 formats supplied in the Day 1 task
- Result: all 24 intent labels match the requested action in the message.
- Result: every `entities` field is valid JSON and contains only values stated
  or directly normalised from the message.
- Result: the required patterns, five code-switching examples, one `UNKNOWN`,
  and one 0.70–0.89 candidate are present.
- Corrections to send: none after the structured cross-check.

## Native-speaker read-aloud gate

| Field | Status |
| --- | --- |
| Designated reviewer | AI Track native Pidgin speaker |
| Phrase list read aloud | Confirmed |
| All 24 messages read aloud | Confirmed |
| Tone confirmed | Approved as natural |
| Corrections sent | Not applicable unless the reviewer requests changes |
| Review date | 2026-10-22 (Africa/Lagos) |

The native-speaker gate is complete. No tone corrections were requested.

## Day 3 additions

- Rows `PG-025` through `PG-030` pass structural label/entity review.
- The AI Track native Pidgin speaker read all six Day 3 prompt files and rows
  `PG-025` through `PG-030` aloud on 2026-10-23 (Africa/Lagos).
- The English and Nigerian Pidgin tone was confirmed as natural and approved.
- Day 3 native-speaker review gate: **Approved**.

## Day 4 additions

- Rows `PG-031` through `PG-036` pass structural label/entity review.
- They cover two `EDIT_PRODUCT`, two `ADD_STOCK`, one `DENY`, and one
  `CONFIRM` case.
- The AI Track native Pidgin speaker read all six rows aloud on 2026-10-23
  (Africa/Lagos).
- The tone was confirmed as natural; no corrections were requested.
- Day 4 native-speaker review gate: **Approved**.

## Day 6 additions

- Rows `PG-BUY-013` through `PG-BUY-018` and the code-switched English row
  `EN-BUY-018` pass structural label/entity review.
- The AI Track native Pidgin speaker read the new examples in all four hardened
  Day 6 prompts, the Day 6 buyer-hardening phrase section, `EN-BUY-018`, and
  `PG-BUY-013` through `PG-BUY-018` aloud on 2026-10-24 (Africa/Lagos).
- The English and Nigerian Pidgin tone was confirmed as natural and approved.
- No tone corrections were requested.
- Day 6 native-speaker review gate: **Approved**.

## Days 7–8 KNOW additions

- Rows `PG-KNOW-001` through `PG-KNOW-018` pass structural label/entity review.
- The AI Track native Pidgin speaker read the Pidgin/code-switched examples in
  all six KNOW prompts, the KNOW phrase section, all 18 rows, and the new Pidgin
  seller copy aloud on 2026-10-24 (Africa/Lagos).
- The English and Nigerian Pidgin tone was confirmed as natural and approved.
- No tone corrections were requested.
- Days 7–8 native-speaker review gate: **Approved**.

## Day 10 additions

- Rows `PG-T2-001` through `PG-T2-011` pass structural CSV, identifier and
  JSON validation.
- They cover five MARK_DISPATCHED variants, five dispute reasons, and one
  additional code-switched dispute report.
- The Day 10 dispatch/dispute phrase section and the Pidgin examples in
  `MARK_DISPATCHED.prompt.md` and `DISPUTE_REPORT.prompt.md` are ready for
  read-aloud review.
- The AI Track native Pidgin speaker read the two prompt examples, the phrase
  section and all 11 rows aloud on 2026-10-24 (Africa/Lagos).
- The English and Nigerian Pidgin tone was confirmed as natural and approved.
- No corrections were requested.
- Day 10 native-speaker review gate: **Approved**.
