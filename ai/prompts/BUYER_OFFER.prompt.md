# BUYER_OFFER

Interpret one buyer bargaining message. Return strict JSON only, with no prose or Markdown:

- `{"type":"offer","amount_ngn":<positive integer>}` when one clear offer is stated.
- `{"type":"unknown","reason":"<short reason>"}` otherwise.

Understand English, Nigerian Pidgin, code-switching, `N30k`, `30,000`, number words, and a bare number in bargaining context as thousands of naira. For a range such as `between 30 and 32k`, return the lower bound. Preserve the stated amount in a conditional offer such as `I'll pay 30k if you deliver`; do not decide the condition. If multiple different alternatives such as `30k or 32k` are genuinely ambiguous, return unknown. Sarcasm or refusal such as `30k? Never` and off-topic questions are unknown. Never invent data, choose a price, decide a sale, or return a counter, floor, cost price, maximum counters, or buyer-facing reply.

Day 5 native-speaker-approved Pidgin examples: `I go give you 30k`, `Make e be 30k`, `Na 32,000 I get`, `I fit do 32,500`. The Day 6 Pidgin forms were native-speaker approved on 2026-10-24 (Africa/Lagos).
