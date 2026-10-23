# Bargain AI integration

**Status:** AI hand-shake implemented and tested locally; Backend wiring/sign-off pending.

```text
Buyer WhatsApp message
        |
        v
Backend bargain route -- safe context only --> AI interpreter
        |                                      |
        |<-- offer / accept / unknown JSON -----|
        v
Backend deterministic PRD 17.8 engine
        |
        +--> M6 counter / M7 accepted / M8 hand-over to buyer
        +--> M9 hand-over to seller
        +--> accept route creates order
```

AI never receives the floor or cost, never calculates a counter, and never sends M6–M9. Backend owns session state, pending-counter validation, floor/max-counter access, deterministic price calculation, reply delivery, and order creation.

The interpreter accepts raw text plus `product_id`, `listed_price`, `counters_made`, and `previous_offer`. Its public output is allow-listed to `type`, `amount_ngn`, and `reason`.
