# Day 3 AI Track review

**Review date:** 2026-10-23 (Africa/Lagos)

| Check | Status | Evidence or blocker |
| --- | --- | --- |
| Transcription works and falls back | Pass | OGG/Opus provider smoke evidence plus automated success, long-note, failure/M18, deletion, and English and Pidgin voice-to-LIST-to-save tests. |
| Intent classifier and confidence branch | Pass | Thresholds imported from central config; all branches tested; confirmation remains mandatory; provider, fallback, and deterministic results are routed through the extraction logger. |
| LIST confirmation flow | Pass | M2 proposal saves nothing; Yes calls the injected Products API and emits M3/M4/M5; No, cancel, stale, and expired states do not save. |
| Caption generation | Pass | M5 values come from the saved record; exact template fallback tested. |
| LIST_PRODUCT extraction | Pass | Required entities and optional `category`/`description` extraction implemented; provider and rule paths tested. |
| EDIT_PRODUCT and ADD_STOCK extraction | Pass | Day 3 entity schemas implemented and prompt tests pass. |
| Price, quantity, due-date parser | Pass | PRD 17.3 formats and Africa/Lagos boundaries covered by automated tests. |
| Validation and edge cases | Pass | Day 3 failure and warning paths have automated evidence; cost/photo warnings are seller-visible and excess-stock copy includes the available maximum. No failure saves a record. |
| Entity F1 | Pass | Day 3 entity F1 is 94.5%; per-entity results are in evaluation run 1. |
| Day 3 prompts | Pass | Six strict-JSON prompt files implemented with forbidden-content and fallback rules. |
| M2–M5 copy | Pass | Matches the supplied PRD 10.8 text. |
| M17 and M18 copy | Blocked | Functional EN/PG copy exists, but the pasted brief does not provide the verbatim PRD 10.8 source text for exact comparison. |
| Pidgin language layer | Pass | Six new labelled messages and code-switching examples added; native-speaker read-aloud approval recorded 2026-10-23. |
| Prompt review gate | Pass | Eighteen prompt tests pass; all six prompts and six new Pidgin rows were read aloud and approved 2026-10-23. |
| Evaluation harness and run 1 | Pass | 66 examples; 98.5% overall, 97.2% English, and 100% Pidgin intent accuracy; 94.5% Day 3 entity F1; 84.2% end-to-end success; all 66 per-message results are recorded. |
| Rule-based fallback | Pass | Simulated provider failure and exhausted 429 retries still return a LIST response. |
| Quota tracking | Pass | Daily log started; audited runs record requests and tokens; runtime tracker accounts separately for STT, primary, and fallback roles and alerts at 20% headroom. |
| Day 3 edge cases | Pass | Applicable checklist rows link to automated test evidence; the complete suite passes 33/33 tests. |
| No secrets leaked | Pass | Repository scan finds no API-key value; runtime reads only the environment variable. |
| Day 4 plan | Partial | Local interface contract and work plan exist; Backend must confirm the real Products API and photo/flyer contracts. |

## Blockers to raise in the daily lead sync

1. Backend must confirm the Products API endpoint/schema, idempotency, errors,
   authentication, and the photo/flyer handoff.
2. Design or the PRD owner must supply the verbatim M17 and M18 copy from PRD
   10.8 for exact-copy verification.
3. Backend still owns the incomplete Meta WhatsApp and Cloudinary/Render limits
   sections carried over from Day 2.
