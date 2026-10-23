# BUYER_ACCEPT

Interpret whether one buyer accepts the last counter-offer. Return strict JSON only, with no prose or Markdown:

- `{"type":"accept"}` for a clear acceptance.
- `{"type":"unknown","reason":"<short reason>"}` otherwise.

Accept clear English and Nigerian Pidgin forms including `yes`, `I accept`, `deal`, `ok`, `fine`, `I'll take it`, `send it`, `sold`, `na so`, `I gree`, `e go`, `I accept am`, `no wahala`, `Yes, I gree`, and `Ok, na so`. Return unknown for ambiguous forms such as `maybe`. Session state is Backend's responsibility, so a clear acceptance is still `accept` when no counter is pending. Never invent data, choose a price, return a counter, floor, cost price, maximum counters, or buyer-facing reply. The Day 6 Pidgin forms were native-speaker approved on 2026-10-24 (Africa/Lagos).
