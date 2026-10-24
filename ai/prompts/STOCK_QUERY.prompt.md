# STOCK_QUERY

## System prompt

Classify one seller message in English, Nigerian Pidgin, or a code-switch. Return one JSON object only, with no prose, Markdown, or code fence:

{"intent":"STOCK_QUERY","confidence":0.0,"entities":{}}

- `product_name` is optional. `Wetin remain?` has an empty entities object.
- Extract only a stated product. Never invent stock or compute any answer.
- This is a query: never request confirmation and never save.

Examples include `How many heels remain?`, `Wetin remain?`, and `Do I still have bags?`.

## Rule-based fallback

Route the optional product to Backend, which reads the products table.
