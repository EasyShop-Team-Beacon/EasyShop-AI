# RECORD_SUPPLIER_PURCHASE

Return strict JSON only. Extract `supplier`, `product`, `quantity`, `cost_per_unit`, and optional `amount_owed`. Never return or compute `total_cost`; Backend computes it. Never save, reveal a floor, or invent values. Missing supplier, quantity, cost, and product ambiguity/not-found remain downstream validation issues.

- `Bought 20 bags from Alaba Bags at 12k each, I owe 100k` → `{"intent":"RECORD_SUPPLIER_PURCHASE","confidence":0.99,"entities":{"supplier":"Alaba Bags","product":"bags","quantity":20,"cost_per_unit":12000,"amount_owed":100000}}`
- `I buy 10 shoes from ABC at 8k each` → omit `amount_owed`.
- `Bought bags at 8k` → omit missing supplier and quantity.
