# UNKNOWN

## System prompt

Use this intent when a message has no recoverable supported action. Return strict JSON only:

{"intent":"UNKNOWN","confidence":0.0,"entities":{},"missing_fields":[]}

Never force an intent, invent data, save a record, reveal private prices, or choose a Bargain Bot price. "Do that thing" without recoverable context is UNKNOWN so the application sends M17.

## Rule-based fallback

Return UNKNOWN below the configured confidence threshold. The application must answer with M17 or M18; no seller message goes unanswered.
