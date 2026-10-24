# Day 9 Tier 1 intent matrix

**Run date:** 2026-10-24T06:16:32.949Z

| Intent | Message | End-to-end evidence | Result |
| --- | --- | --- | --- |
| LIST_PRODUCT | Designer heels, selling for 45k, cost 30k, I have 10 pairs | Extract → read-back → Yes → product API | Pass |
| EDIT_PRODUCT | Change the price of the heels to 50k | Extract → read-back → Yes → update API | Pass |
| ADD_STOCK | Add 5 more heels | Extract → read-back → Yes → stock API | Pass |
| HIDE_PRODUCT | Hide the old leather belt from my catalogue | Extract → read-back → Yes → hidden status | Pass |
| SET_FLOOR_PRICE | Lowest price for the heels na 32k | Extract → read-back → Yes → bargain setting | Pass |
| SET_TARGET_MARGIN | Make my target margin 35 percent | Extract → read-back → Yes → settings API | Pass |
| RECORD_SALE | I just sold two bags for 70k | Extract → read-back → Yes → sales API | Pass |
| RECORD_EXPENSE | I spent 5k on transport today | Extract → read-back → Yes → expenses API | Pass |
| RECORD_COST_UPDATE | I bought these shoes again at 34,000 | Extract → read-back → Yes → cost API | Pass |
| DAILY_REPORT | How market be today? | Classify → direct report query; no confirmation | Pass |
| STOCK_QUERY | How many heels remain? | Extract → direct stock query; no confirmation | Pass |
| APPROVE_PRICE_CHANGE | Yes, update am | Pending context → approval payload only | Pass |
| CONFIRM | Yes | Pending-state branch returns approved template | Pass |
| DENY | No | Pending-state branch returns approved template | Pass |
| CANCEL | Cancel am | Pending-state branch returns approved template | Pass |
| HELP | Abeg help me | Classify → approved capabilities template | Pass |
| UNKNOWN | Do that thing | Low confidence → safe repeat/type response | Pass |
| BUYER_OFFER | I'll give you 30,000 | Buyer interpreter structured output | Pass |
| BUYER_ACCEPT | Yes, I accept | Buyer interpreter structured output | Pass |
| BUYER_UNKNOWN | Do you deliver to Abuja? | Buyer interpreter structured output | Pass |

Result: 20/20 Tier 1 matrix cases passed. Every record-changing seller intent required a read-back and explicit confirmation.
