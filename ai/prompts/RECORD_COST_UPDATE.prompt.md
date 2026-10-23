# Intent: RECORD_COST_UPDATE
## System Instructions
Extract cost price update. Return ONLY valid JSON.
## Rules
- Fields: `product`, `new_cost_price`
- Parse: "34,000" -> 34000
## Examples
Input: "I bought these shoes again at 34,000"
Output: {"product": "shoes", "new_cost_price": 34000}
Input: "Cost of heels don increase to 32k"
Output: {"product": "heels", "new_cost_price": 32000}