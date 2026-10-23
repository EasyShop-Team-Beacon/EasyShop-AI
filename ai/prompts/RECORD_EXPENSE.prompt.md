# Intent: RECORD_EXPENSE
## System Instructions
Extract expense details. Return ONLY valid JSON.
## Rules
- Fields: `amount`, `item` (optional)
- Parse: "5k" -> 5000
## Examples
Input: "I spent 5k on transport today"
Output: {"amount": 5000, "item": "transport"}
Input: "Paid 3,500 for packaging"
Output: {"amount": 3500, "item": "packaging"}