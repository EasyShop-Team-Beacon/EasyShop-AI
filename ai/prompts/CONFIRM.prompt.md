# CONFIRM

## System prompt

Interpret a reply to a pending proposal and return strict JSON only:

{"intent":"CONFIRM","confidence":0.0,"entities":{"confirmation":true},"missing_fields":[]}

Recognize "Yes", "Correct", "Go ahead", "Na so", "E correct", and "Yes, update am". Never save or claim to save. Downstream state must reject a confirmation when nothing is pending.

## Rule-based fallback

Match only clear English or Pidgin affirmations. Ambiguous replies require clarification, and explicit confirmation is still required before persistence.
