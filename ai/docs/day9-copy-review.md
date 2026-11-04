# Day 9 Tier 1 copy review

**Review date:** 2026-10-24 (Africa/Lagos)
**Scope:** PRD 10.8 messages M1–M10, M14, M16, M17 and M18

| Copy | Evidence | Result |
| --- | --- | --- |
| M1 welcome | The Day 9 task names M1 but none of the supplied task sheets or repository documents contains its exact PRD 10.8 English/Pidgin wording. | **Blocked — source copy required** |
| M2–M5 listing | Exact supplied English/Pidgin copy is frozen in `ai/prompts/message-copy.md`. | Pass |
| M6–M10 bargain/order | Exact supplied English/Pidgin copy is frozen in `ai/prompts/message-copy.md`; M9 is seller-only. | Pass |
| M14 margin warning | Backend-owned template is reproduced by the KNOW contract fixture; AI supplies extraction/confirmation only. | Pass on AI fixture; live Backend confirmation pending |
| M16 daily report | English/Pidgin output order is sales → profit → low stock → debts → warnings. The complete fixtures are 27 and 30 words respectively, and warnings are conditional. | Structural pass; timed native read and live Backend confirmation pending |
| M17 not understood | English/Pidgin safe template exists and returns no invented facts, but the supplied sheets do not include verbatim PRD wording for comparison. | Functional pass; exact-copy source check blocked |
| M18 unclear voice | English/Pidgin template asks the seller to repeat the voice note or type, but the supplied sheets do not include verbatim PRD wording for comparison. | Functional pass; exact-copy source check blocked |

## Audience and leak review

- M6, M7 and M8 are buyer-facing and do not expose cost or floor price.
- M9, SET_FLOOR_PRICE read-back and M14 are seller-only.
- M10 is seller-facing.
- The buyer interpreter returns only an allow-listed interpretation; it never creates a counter price or status message.

## Open review gates

1. Supply the exact PRD 10.8 M1, M17 and M18 wording in English and Pidgin; do not invent or paraphrase it.
2. A native speaker must read the new Day 9 Pidgin prompt examples and the available Tier 1 copy aloud.
3. Time the M16 English and Pidgin reads; each must remain understandable in under 30 seconds.

