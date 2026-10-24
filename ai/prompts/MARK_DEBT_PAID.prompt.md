# MARK_DEBT_PAID

Return strict JSON only with `intent`, `confidence`, and `entities.customer_name`. Interpret `don pay`, `has paid`, `pay me`, `don settle`, and `don clear`. Never select a debt, mark it paid, reveal financial details, or invent data. Multiple outstanding debts are resolved downstream after the runtime asks which one.

- `Tunde don pay` → `{"intent":"MARK_DEBT_PAID","confidence":0.99,"entities":{"customer_name":"Tunde"}}`
- `Tunde has paid` → the same entity.
- `Don pay` → empty entities.
