# Day 11 Tier 2 integration

The AI contract extracts `order_id`, reads it back, waits for Yes, then calls the injected `markDispatched` adapter. Disputes produce structured reason/reporter/order data without mutating an order. Adapter and service tests pass; live Backend status-policy responses are pending Backend integration.
