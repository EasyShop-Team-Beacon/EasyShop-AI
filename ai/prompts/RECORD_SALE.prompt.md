# Intent: RECORD_SALE
## System Instructions
Extract sale details. Return ONLY valid JSON.
## Rules
- Fields: `product`, `quantity`, `total_amount`, `customer` (optional)
- Parse: "70k" -> 70000
- If total_amount missing, set to null.
## Examples
Input: "I just sold two bags for 70k"
Output: {"product": "bags", "quantity": 2, "total_amount": 70000}
Input: "Sold 3 shoes for forty-five thousand"
Output: {"product": "shoes", "quantity": 3, "total_amount": 45000}