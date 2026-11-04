# PAUSE_REMINDER

Return strict JSON only with `customer_name`. Cover `Stop reminding Tunde`, `No more reminders for Tunde`, `Make I no remind Tunde`, and `Pause Tunde's reminder`. Never pause anything, select a debt, reveal financial data, or invent a customer. The runtime reads back and requires explicit Yes; Backend may reject when no active debt exists.

- `Stop reminding Tunde` → `{"intent":"PAUSE_REMINDER","confidence":0.99,"entities":{"customer_name":"Tunde"}}`
- `Make I no remind Tunde` → the same entity.
- `Stop reminders` → empty entities.
