# Day 18 final rehearsal

**Frozen AI commit:** `21ac244`

**Run date:** 2026-10-24 (Africa/Lagos)

**Scope:** production AI code with deterministic Backend fixtures

| Rehearsal | English | Pidgin | Mixed | AI result |
| --- | --- | --- | --- | --- |
| LIST: extract → read-back → Yes → save hand-off | Pass | Pass | Pass | Clean |
| SELL: offer interpretation; Backend-owned decision | Pass | Pass | Pass | Clean |
| KNOW: report route; cost update; price approval | Pass | Pass | Pass | Clean |
| Tier 2 extraction/routing | Pass | Pass | Covered across frozen set | Clean |

The final deterministic suite passed 141/141 and the frozen golden set passed 239/239. No AI code, prompt or config changed after the Day 17 commit.

This is not a full deployed product acceptance test. WhatsApp transport, image upload, public catalog, payment, order creation, WebSimChannel, delivery-code generation and persistent sleep/wake recovery remain owned by Frontend/Backend.
