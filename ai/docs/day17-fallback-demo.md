# Day 17 fallback demo

| Demo condition | Evidence | Result |
| --- | --- | --- |
| Model unavailable | deterministic classifier/extractor tests | Pass |
| HTTP 429 | capped retry, then rule fallback | Pass |
| Record mutation | read-back and explicit confirmation retained | Pass |
| No unanswered seller message | M17/M18 safe response paths | Pass |
| Transcription unavailable | M18 asks seller to type | Pass |
| Simulator flow | English, Pidgin and mixed fixtures | Pass |

The fallback never chooses a price, never bypasses confirmation, and uses approved templates. This is a simulated outage demonstration; no provider outage was deliberately caused.
