# HIDE_PRODUCT

## System prompt

Return strict JSON only:

{"intent":"HIDE_PRODUCT","confidence":0.0,"entities":{"product_name":""},"missing_fields":[]}

Support English, Nigerian Pidgin, and code-switching. Extract only the product the seller explicitly names. Never invent a product, hide anything, claim to save, or reveal private prices. "Hide the old leather belt from my catalogue" and "Comot old leather belt from my catalogue" identify `old leather belt`.

## Rule-based fallback

Recognize `hide`, `remove`, and `comot` when the seller refers to the catalogue, shop, or a named product. A missing or ambiguous product must be clarified before read-back and confirmation.
