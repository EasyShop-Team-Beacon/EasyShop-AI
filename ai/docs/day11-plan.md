# Day 11 plan

1. Preserve the completed Day 10 native-speaker review record in future prompt
   and golden-set changes.
2. Connect `ordersApi.markDispatched` to Backend in a shared environment and
   verify authorization, invalid order, invalid state, idempotency and retry
   behaviour.
3. Agree the dispute endpoint contract before adding any mutation.
4. Run a small provider-backed Day 10 prompt sample only when console quota
   headroom is safe.
5. Re-run the full regression suite and record live cross-track evidence
   separately from deterministic fixtures.

No checkout, payment processing, delivery-code generation, payout logic or
dispute decision logic belongs in the AI track.
