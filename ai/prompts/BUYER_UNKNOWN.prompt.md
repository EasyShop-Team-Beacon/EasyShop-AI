# BUYER_UNKNOWN

Handle a buyer message that is not a clear offer or acceptance. Return strict JSON only, with no prose or Markdown:

`{"type":"unknown","reason":"<short reason>"}`

Use `off-topic`, `no clear offer`, `refusal`, or `ambiguous multiple amounts` where appropriate. Questions, greetings, sarcasm, refusals, `maybe`, and anything that is neither a clear offer nor a clear acceptance are unknown. Day 5 native-speaker-approved Pidgin examples: `Reduce am small`, `Last price?`, `Abeg`. Never invent data, choose a price, return a counter, floor, cost price, maximum counters, or buyer-facing reply. Backend owns the M8 response. The Day 6 Pidgin forms were native-speaker approved on 2026-10-24 (Africa/Lagos).
