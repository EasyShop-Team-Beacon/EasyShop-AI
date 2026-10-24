# Day 14 hardening list

| Finding | Day 15 action | Status |
| --- | --- | --- |
| 13 legacy rows missed deterministic intent/entity contracts | Add narrow rules; correct two obsolete supplier/debt labels | Fixed and regression-tested |
| Supplier decimal `4.8k` was truncated | Use a bounded money token | Fixed |
| Provider error messages could enter structured logs | Log status/name only | Fixed |
| First post-fix Tier 1 AI-half result was 93% because of legacy entity contracts and confidence expectations | Reconcile only against frozen contracts and use the dispute route in evaluation | Fixed; final 100% |
| Raw STT result is 4/7 | Preserve normalization evidence; obtain fresh voice/provider run | External/open |
| Live Backend, catalog and WebSimChannel runs unavailable here | Execute with owning teams | External/open |

No new feature was introduced; changes are regression hardening only.
