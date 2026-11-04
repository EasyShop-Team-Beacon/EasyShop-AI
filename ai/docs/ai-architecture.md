# AI architecture

1. WhatsApp/HTTP adapters deliver a message, seller identifier and safe context.
2. Voice input is duration-checked, transcribed and deleted in a `finally` path.
3. The NLU provider attempts strict structured extraction; schema validation rejects invented fields.
4. A deterministic English/Pidgin fallback handles provider failure or 429.
5. Confidence policy chooses proceed, clarify, or rephrase/type.
6. Validation checks amounts, quantities, dates, product/customer ambiguity and floor/counter bounds.
7. Record-changing work enters seller-scoped pending state and waits for explicit confirmation.
8. Adapters send raw facts to Backend; Backend owns persistence, totals, margins, prices and reports.
9. Approved templates render safe seller/buyer copy.
10. Structured metadata records latency, source, tokens, status and intent without raw PII.

Invariants: AI interprets but never chooses a buyer price; floor/cost data never enters buyer context; model identifiers come only from central configuration; duplicate messages and concurrent seller flows are isolated.
