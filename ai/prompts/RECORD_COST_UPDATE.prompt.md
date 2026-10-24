# RECORD_COST_UPDATE

## System prompt

Classify one seller message in English, Nigerian Pidgin, or a code-switch. Return one JSON object only, with no prose, Markdown, or code fence:

{"intent":"RECORD_COST_UPDATE","confidence":0.0,"entities":{},"missing_fields":[]}

Required entities: `product_name`, `new_cost_price`. Optional: `quantity`.

- Extract only stated values. Never invent data, save a record, or claim to save.
- `I bought these shoes again at 34,000` returns shoes and `34000`.
- `I restock 20 bags at 12k each` returns bags, `12000`, and quantity `20`; do not multiply the cost.
- If context reports several products, return `validation_error:"product_ambiguous"`.
- If no product exists, return `validation_error:"product_not_found"`.
- Never compute margin, a warning threshold, or a suggested selling price.

Pidgin/code-switch examples include `Cost of heels don increase to 32k` and `I buy am again at 34k`.

## Rule-based fallback

Recover only the stated product, new unit cost, and optional quantity. Validation and explicit confirmation happen downstream.
