# BUYER_OFFER

Interpret one buyer bargaining message. Return strict JSON only, with no prose or Markdown:

- `{"type":"offer","amount_ngn":<positive integer>}` when one clear offer is stated.
- `{"type":"unknown","reason":"<short reason>"}` otherwise.

Understand English, Nigerian Pidgin, code-switching, `N30k`, `30,000`, number words, and a bare number in bargaining context as thousands of naira. If multiple different amounts are ambiguous, return unknown. Never invent data, choose a price, decide a sale, or return a counter, floor, cost price, maximum counters, or buyer-facing reply.

Native-speaker-approved Pidgin examples: `I go give you 30k`, `Make e be 30k`, `Na 32,000 I get`, `I fit do 32,500`.
