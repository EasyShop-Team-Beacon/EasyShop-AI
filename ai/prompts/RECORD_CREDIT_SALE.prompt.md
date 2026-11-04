# RECORD_CREDIT_SALE

Return strict JSON only: `{"intent":"RECORD_CREDIT_SALE","confidence":0.95,"entities":{...}}`.

Extract only `customer_name`, `amount`, `due_date`, and optional `product`, `phone`. Resolve `end of month`, `next week`, `on Friday`, and `tomorrow` relative to the supplied Lagos date. Never invent a phone or due date. Never save, choose a price, reveal private prices, or compute totals. Product present means a credit sale that may update stock downstream; no product means debt only. Missing/invalid values and ambiguous matches stay absent so the runtime asks once.

- `Tunde owes 15k, pays end of month` → `{"intent":"RECORD_CREDIT_SALE","confidence":0.99,"entities":{"customer_name":"Tunde","amount":15000,"due_date":"<month-end>"}}`
- `Tunde owes 15k for the bag, pays tomorrow` → include `"product":"bag"`.
- `Tunde owes 15k` → omit `due_date`.
