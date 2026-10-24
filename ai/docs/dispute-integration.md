# Dispute-language integration

The interpreter recognises five report reasons:

- `not_received`
- `wrong_or_damaged_item`
- `refund_request`
- `buyer_refused_delivery_code`
- `buyer_no_show`

It labels the reporter as buyer or seller and includes only a stated
`order_id`. When the problem is recognisable but the identifier is absent,
the service asks which order. When the problem is unclear, ordinary UNKNOWN
handling remains in place.

This component does not decide fault, refund eligibility, refund amount,
payout, delivery-code validity or resolution. It performs no mutation.
