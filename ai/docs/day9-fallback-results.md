# Day 9 Tier 1 fallback results

**Date:** 2026-10-24 (Africa/Lagos)

The deterministic fallback evaluation loaded all 166 golden-set messages. Tier 1 results were:

- Intent accuracy: **100.0%**.
- Entity F1: **100.0%**.
- AI-half end-to-end task success: **100.0%**.
- Pidgin accuracy across the whole fallback set: **87.5%**, above the PRD target of 80%.

The 20-case Tier 1 intent matrix also passed 20/20, including LIST, SELL, KNOW, confirmations, cancellation, HELP and UNKNOWN. Provider-down tests confirm rule parsing and approved templates answer every Tier 1 route. Failed transcription returns M18 and asks the seller to repeat or type.

The fallback deliberately does not implement Days 10–13 Tier 2 actions. Those rows may remain `UNKNOWN` during an outage until their scheduled delivery window.
