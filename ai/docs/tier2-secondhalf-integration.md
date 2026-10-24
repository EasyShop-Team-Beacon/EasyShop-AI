# Tier 2 second-half integration

Four record-changing intents use a 30-minute pending state and call their injected adapter only after explicit Yes. Deny/Cancel clears the state without mutation. CUSTOMER_QUERY and CUSTOMER_HISTORY call query adapters immediately and create no pending state. Deterministic service tests cover all six; live Backend calls are not available in this AI-only checkout.
