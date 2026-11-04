# CUSTOMER_HISTORY

Return strict JSON only with `customer_name`. This query needs no confirmation. Cover `What did Tunde buy?`, `Tunde purchase history`, `Wetin Tunde buy?`, and `Tunde don buy wetin?`. Never invent history or financial data; Backend supplies results and not-found errors.

- `What did Tunde buy?` → `{"intent":"CUSTOMER_HISTORY","confidence":0.99,"entities":{"customer_name":"Tunde"}}`
- `Tunde purchase history` → the same entity.
- `Show purchase history` → empty entities.
