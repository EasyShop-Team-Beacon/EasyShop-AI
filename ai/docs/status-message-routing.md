# Status-message routing

M11, M12 and M13 are Backend-triggered messages.

| Copy | Trigger owner | Backend-supplied fields | AI responsibility |
| --- | --- | --- | --- |
| M11 payment received | Backend payment event | `id` | Render approved EN/PG copy |
| M12 order confirmed | Backend confirmation flow | `id`, `code` | Render approved EN/PG copy for the intended buyer |
| M13 delivered/payout | Backend fulfilment event | `id`, `net` | Format Naira and render approved EN/PG copy |

AI is not in the payment webhook, order-confirmation, delivery-code generation,
delivery verification or payout path. The delivery code is not accepted in
seller NLU and must not be logged by AI.
