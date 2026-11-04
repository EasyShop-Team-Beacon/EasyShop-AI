# Backend contract: Tier 2 second half

| Intent | AI payload | Confirmation | Backend action |
| --- | --- | --- | --- |
| RECORD_CREDIT_SALE | `customer_name`, `amount`, `due_date`, optional `product`, `phone` | Yes | `POST /api/v1/debts` |
| MARK_DEBT_PAID | `customer_name` | Yes | `PATCH /api/v1/debts/:id/pay` |
| RECORD_SUPPLIER_PURCHASE | `supplier`, `product`, `quantity`, `cost_per_unit`, optional `amount_owed` | Yes | supplier-purchase adapter; proposed `POST /api/v1/supplier-purchases` |
| CUSTOMER_QUERY | empty object | No | `GET /api/v1/customers/top` |
| CUSTOMER_HISTORY | `customer_name` | No | `GET /api/v1/customers/:id` |
| PAUSE_REMINDER | `customer_name` | Yes | `PATCH /api/v1/debts/:id/cancel` |

AI never returns supplier `total_cost`; Backend computes it. A product-bearing credit sale is flagged by the presence of `product`; Backend owns stock changes. Typed Backend failures are converted to safe messages and raw errors are never exposed. Backend agreement and live endpoint verification remain pending.
