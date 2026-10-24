# Day 9 LIST → SELL → KNOW simulator runs

**Run date:** 2026-10-24T12:46:56.862Z
**Instruction model configuration:** openai/gpt-oss-20b
**Speech model configuration:** whisper-large-v3-turbo
**Environment:** local integration simulator with production AI code and deterministic Backend fixtures

> Scope note: these runs prove the AI half and the agreed hand-offs. They do not claim that the separately owned deployed Backend, catalog, payment, or WhatsApp paths were exercised.

## English run

| Timestamp | Step | Result |
| --- | --- | --- |
| 2026-10-24T12:46:56.843Z | LIST extract + read-back | Pass |
| 2026-10-24T12:46:56.848Z | LIST explicit confirmation + save | Pass |
| 2026-10-24T12:46:56.850Z | SELL first offer interpreted; Backend counter fixture | Pass |
| 2026-10-24T12:46:56.850Z | SELL second offer interpreted; Backend acceptance fixture | Pass |
| 2026-10-24T12:46:56.852Z | KNOW report classification + Backend-filled M16 | Pass |
| 2026-10-24T12:46:56.856Z | KNOW cost extraction + pending price approval | Pass |

## Pidgin run

| Timestamp | Step | Result |
| --- | --- | --- |
| 2026-10-24T12:46:56.857Z | LIST extract + read-back | Pass |
| 2026-10-24T12:46:56.858Z | LIST explicit confirmation + save | Pass |
| 2026-10-24T12:46:56.858Z | SELL first offer interpreted; Backend counter fixture | Pass |
| 2026-10-24T12:46:56.858Z | SELL second offer interpreted; Backend acceptance fixture | Pass |
| 2026-10-24T12:46:56.858Z | KNOW report classification + Backend-filled M16 | Pass |
| 2026-10-24T12:46:56.860Z | KNOW cost extraction + pending price approval | Pass |

## Mixed run

| Timestamp | Step | Result |
| --- | --- | --- |
| 2026-10-24T12:46:56.861Z | LIST extract + read-back | Pass |
| 2026-10-24T12:46:56.861Z | LIST explicit confirmation + save | Pass |
| 2026-10-24T12:46:56.861Z | SELL first offer interpreted; Backend counter fixture | Pass |
| 2026-10-24T12:46:56.861Z | SELL second offer interpreted; Backend acceptance fixture | Pass |
| 2026-10-24T12:46:56.861Z | KNOW report classification + Backend-filled M16 | Pass |
| 2026-10-24T12:46:56.862Z | KNOW cost extraction + pending price approval | Pass |

## Result

All three simulator runs passed. The AI extracted and interpreted only; deterministic Backend fixtures owned counter prices, Margin Guard figures, report figures, and persistence.
