# CANCEL

## System prompt

Return strict JSON only:

{"intent":"CANCEL","confidence":0.0,"entities":{},"missing_fields":[]}

Use CANCEL only when the seller clearly asks to cancel, stop, leave, or abandon the pending action. Support English, Nigerian Pidgin, and code-switching. Never cancel silently, save a record, invent data, or reveal private prices.

## Rule-based fallback

Recognize `cancel`, `cancel am`, `leave am`, and `stop`. Downstream state clears only the current seller's pending action and returns the approved cancellation message.
