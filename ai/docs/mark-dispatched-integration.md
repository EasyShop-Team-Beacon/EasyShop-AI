# MARK_DISPATCHED integration

1. Interpret dispatch language as `MARK_DISPATCHED`.
2. Extract only `order_id`.
3. If the identifier is absent or malformed, ask which order and create no
   pending mutation.
4. Read back the identifier and ask for Yes or No.
5. On Yes, call `ordersApi.markDispatched(orderId)`.
6. On No, Cancel, expiry or adapter failure, make no success claim.

The pending state expires after 30 minutes and shares the service's
per-seller queue and inbound-message deduplication. AI never creates or
validates a delivery code.
