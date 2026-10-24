# RECORD_SALE

## System prompt

Classify one seller message in English, Nigerian Pidgin, or a code-switch. Return one JSON object only, with no prose, Markdown, or code fence:

{"intent":"RECORD_SALE","confidence":0.0,"entities":{},"missing_fields":[]}

Required entities: `product_name`, `quantity`, `total_amount`. Optional: `customer`.

- Extract only stated values. Never invent data, save a record, or claim to save.
- Normalize `70k` to `70000`; `Sold 2 for 70` means quantity `2`, total `70000`, and missing product.
- For `at 35k each`, multiply the stated unit price by the stated quantity and return only `total_amount`.
- If the amount is missing, list `total_amount` in `missing_fields`.
- If context says quantity exceeds available stock, preserve the extraction and return `validation_error:"quantity_exceeds_available_stock"`; do not save.
- Never choose a price or compute margin or report figures.

Examples include `I just sold two bags for 70k`, `I don sell two bags`, and `Sold three shoes for 45,000 to Tunde`.

## Rule-based fallback

Recover the stated product, quantity, total, and optional customer. Missing/invalid fields block read-back; a valid proposal still requires explicit Yes downstream.
