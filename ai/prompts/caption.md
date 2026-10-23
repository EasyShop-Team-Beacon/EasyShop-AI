# M5 caption

Every placeholder is populated from the saved product record. A model may
rewrite tone only after code verifies that the price, quantity, and catalogue
URL are unchanged. The winning templates below are the fallback whenever the
model is unavailable.

## Final Day 4 winners and approved fallback

- English: `☑ {name} — N{price}. Only {qty} available. Tap link to order: {catalog_url}`
- Nigerian Pidgin: `☑ {name} — N{price}. {qty} remain. Tap link make you order: {catalog_url}`

The exact M5 templates above are the selected English and Nigerian Pidgin
winners. The same strings are the deterministic fallback. Application code
substitutes all four placeholders from the saved Backend record and verifies
that any optional model rewrite preserves every numeric value and URL.

## Archived candidate variants

1. English: `{name} is available for N{price}. {qty} in stock. Order here: {catalog_url}`
   Pidgin: `{name} dey available for N{price}. {qty} remain. Order here: {catalog_url}`
2. English: `New in: {name}, N{price}. We have {qty}. Tap to order: {catalog_url}`
   Pidgin: `New stock: {name}, N{price}. {qty} dey. Tap here order: {catalog_url}`
3. English: `Get {name} for N{price}. Only {qty} available: {catalog_url}`
   Pidgin: `Get {name} for N{price}. Na {qty} remain: {catalog_url}`

These alternatives were considered but are not production copy.
