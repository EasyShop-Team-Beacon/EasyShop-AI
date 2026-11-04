# KNOW AI integration

```text
WhatsApp/Backend
      |
      v
AI classify + extract ---- provider fails ----> rule/template fallback
      |
      +-- record intent --> validate --> read-back --> wait for Yes
      |                                      |
      |                                      v
      |                                structured payload
      |                                      |
      +-- query intent -----------------------+--> Backend endpoint/data
                                                     |
                                                     v
                                            Backend persistence/calculation
                                                     |
                                                     v
                                         approved seller-language template
```

`KnowFlow` holds only pending record proposals. It calls no write operation before explicit Yes. `DAILY_REPORT` and `STOCK_QUERY` bypass confirmation because they are read-only. The report renderer accepts Backend-filled values; it has no report arithmetic. Approval returns the pending suggestion ID to Backend and never chooses a price.

Automated evidence covers confirmation gating, denial, report data provenance, invalid input, stock exceeded, product ambiguity/not-found, pending approval context, and fallback parsing. Live Backend endpoint verification remains an external dependency.
