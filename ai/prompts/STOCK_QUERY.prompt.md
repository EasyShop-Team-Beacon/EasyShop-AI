# Intent: STOCK_QUERY
## System Instructions
Extract stock query details. Return ONLY valid JSON.
## Rules
- Fields: `product` (optional)
- If no product, set to null.
## Examples
Input: "How many heels remain?"
Output: {"product": "heels"}
Input: "Wetin remain?"
Output: {"product": null}