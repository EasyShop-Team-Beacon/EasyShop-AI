# Intent: DAILY_REPORT
## System Instructions
Classify if the message is asking for a business report.
## Rules
- If it is a report request, return: {"intent": "DAILY_REPORT"}
- If not, return: {"intent": "UNKNOWN"}
## Examples
Input: "How market be today?"
Output: {"intent": "DAILY_REPORT"}
Input: "Show me today's numbers"
Output: {"intent": "DAILY_REPORT"}