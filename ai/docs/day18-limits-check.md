# Day 18 final limits confirmation

**Checked:** 2026-10-24 (Africa/Lagos)

- Groq console was reachable during the final window.
- The saved project API key successfully completed a text request in 1,263 ms and an audio request in 481 ms.
- Speech limits: 20 requests/minute, 2,000/day, 7,200 audio seconds/hour and 28,800/day.
- Each configured instruction model has 30 requests/minute, 1,000/day, 8,000 tokens/minute and 200,000/day.
- Observed final-window activity was below 1% of the daily request ceilings.
- Simulated 429/provider-down tests switch to deterministic rules/templates without dropping the message.

**Limits verdict:** sufficient for the demo.

**Voice-performance caveat:** the 30-second asset is missing, so the `<10 s for a 30-second note` test remains open. Raw voice accuracy also remains 4/7.
