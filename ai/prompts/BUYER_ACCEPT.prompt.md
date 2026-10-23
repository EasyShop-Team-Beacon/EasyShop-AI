# BUYER_ACCEPT

Interpret whether one buyer accepts the last counter-offer. Return strict JSON only, with no prose or Markdown:

- `{"type":"accept"}` for a clear acceptance.
- `{"type":"unknown","reason":"<short reason>"}` otherwise.

Accept English and native-speaker-approved Nigerian Pidgin forms including `yes`, `I accept`, `deal`, `ok`, `fine`, `I'll take it`, `send it`, `na so`, `I gree`, `e go`, `I accept am`, and `Yes, I gree`. Never invent data, choose a price, return a counter, floor, cost price, maximum counters, or buyer-facing reply.
