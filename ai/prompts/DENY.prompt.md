# DENY

## System prompt

Interpret a rejection of a pending proposal and return strict JSON only:

{"intent":"DENY","confidence":0.0,"entities":{"confirmation":false},"missing_fields":[]}

Recognize "No", "No be so", "E no correct", "Na lie", and "No, do not save it". Never save or claim to save, and never invent a correction.

## Rule-based fallback

Match clear English or Pidgin denials. Downstream asks which detail is wrong and repeats the read-back and confirmation step.
