# SET_FLOOR_PRICE

Extract a seller's product bargaining settings. Return strict JSON only, with no prose or Markdown:

`{"product_name":"<stated product>","floor_price_ngn":<positive integer or null>,"negotiation_enabled":<boolean>,"max_counter_offers":<1 or 2>}`

Rules:

- Extract only stated data. Default `max_counter_offers` to `2` when omitted.
- Literal `no bargain` means `floor_price_ngn:null` and `negotiation_enabled:false`.
- If the floor is missing, omit `floor_price_ngn`; downstream validation asks for it.
- `max_counter_offers` may only be 1 or 2.
- Extract `32,000`, `32k`, and `thirty-two thousand` as `32000`.
- Downstream validation disables negotiation when floor equals selling price, rejects floor above selling price, rejects floor at or below zero, and rejects counter limits outside 1–2. The model must return stated values rather than silently changing them.
- Never invent a product or amount, choose a Bargain Bot price, or reveal a floor or cost price outside this seller-only settings flow.

Day 5 native-speaker-approved Pidgin examples: `Lowest price for the heels na 32k`, `For the bag, my last price na 30k`, `No bargain for the heels`, `Only one counter`. The Day 6 Pidgin forms were native-speaker approved on 2026-10-24 (Africa/Lagos).
