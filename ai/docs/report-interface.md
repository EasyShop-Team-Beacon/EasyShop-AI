# Daily report interface

**AI-side freeze:** 2026-10-24 (Africa/Lagos)
**Backend acknowledgement:** Pending external confirmation

The AI sends `DAILY_REPORT` with `{}` and no confirmation. Backend calls `GET /api/v1/reports/daily`, applies Africa/Lagos day boundaries and PRD 17.10 calculations, then supplies:

```json
{
  "date": "24 Oct 2026",
  "sales": 145000,
  "count": 4,
  "profit": 45000,
  "items": "heels (2)",
  "debts": "Tunde N10,000 overdue",
  "warnings": "Price review pending for shoes."
}
```

`warnings` is empty unless an unresolved Margin Guard suggestion exists. The renderer inserts Backend values into exact M16 English/Pidgin copy and performs formatting only.

## Contract issue requiring Backend/Design decision

PRD 17.10 requires an Expenses and After expenses line when expenses exist, while the supplied exact M16 copy has no such placeholders. AI preserves exact M16. Backend and Design must confirm whether to extend M16 or send a separate approved line; AI must not invent that copy.
