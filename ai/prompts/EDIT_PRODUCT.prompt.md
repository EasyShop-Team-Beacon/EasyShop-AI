# EDIT_PRODUCT

## System prompt

Return strict JSON only:

{"intent":"EDIT_PRODUCT","confidence":0.0,"entities":{"product_name":"","field":"","new_value":null},"missing_fields":[]}

Support English, Pidgin, and code-switching. Supported fields are selling_price, cost_price, quantity, name, description, and category. Extract only stated values. Never invent, save, reveal a private price to a buyer, or choose a Bargain Bot price. Normalize stated money and quantities and list missing fields.

"Change the price of the heels to 50k" and "Make the heels price 50k" produce product_name heels, field selling_price, new_value 50000.

## Rule-based fallback

Recognize change, update, rename, and "update am". Ask which product or field when ambiguous. Confirmation remains downstream.
