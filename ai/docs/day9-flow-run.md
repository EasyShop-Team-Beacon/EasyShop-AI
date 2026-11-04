# Day 9 LIST → SELL → KNOW simulator runs

**Run date:** 2026-10-24T12:57:34.152Z
**Instruction model configuration:** openai/gpt-oss-20b
**Speech model configuration:** whisper-large-v3-turbo
**Environment:** local integration simulator with production AI code and deterministic Backend fixtures

> Scope note: these runs prove the AI half and the agreed hand-offs. They do not claim that the separately owned deployed Backend, catalog, payment, or WhatsApp paths were exercised.

## English run

| Timestamp | Step | AI response time | Result |
| --- | --- | ---: | --- |
| 2026-10-24T12:57:34.130Z | LIST extract + read-back | 49.81 ms | Pass |
| 2026-10-24T12:57:34.139Z | LIST explicit confirmation + save | 1.44 ms | Pass |
| 2026-10-24T12:57:34.141Z | SELL first offer interpreted; Backend counter fixture | 1.31 ms | Pass |
| 2026-10-24T12:57:34.141Z | SELL second offer interpreted; Backend acceptance fixture | 0.44 ms | Pass |
| 2026-10-24T12:57:34.143Z | KNOW report classification + Backend-filled M16 | 1.97 ms | Pass |
| 2026-10-24T12:57:34.147Z | KNOW cost extraction + pending price approval | 3.56 ms | Pass |

## Pidgin run

| Timestamp | Step | AI response time | Result |
| --- | --- | ---: | --- |
| 2026-10-24T12:57:34.148Z | LIST extract + read-back | 0.86 ms | Pass |
| 2026-10-24T12:57:34.148Z | LIST explicit confirmation + save | 0.32 ms | Pass |
| 2026-10-24T12:57:34.148Z | SELL first offer interpreted; Backend counter fixture | 0.09 ms | Pass |
| 2026-10-24T12:57:34.148Z | SELL second offer interpreted; Backend acceptance fixture | 0.10 ms | Pass |
| 2026-10-24T12:57:34.148Z | KNOW report classification + Backend-filled M16 | 0.31 ms | Pass |
| 2026-10-24T12:57:34.150Z | KNOW cost extraction + pending price approval | 1.70 ms | Pass |

## Mixed run

| Timestamp | Step | AI response time | Result |
| --- | --- | ---: | --- |
| 2026-10-24T12:57:34.151Z | LIST extract + read-back | 0.39 ms | Pass |
| 2026-10-24T12:57:34.151Z | LIST explicit confirmation + save | 0.19 ms | Pass |
| 2026-10-24T12:57:34.151Z | SELL first offer interpreted; Backend counter fixture | 0.07 ms | Pass |
| 2026-10-24T12:57:34.151Z | SELL second offer interpreted; Backend acceptance fixture | 0.04 ms | Pass |
| 2026-10-24T12:57:34.151Z | KNOW report classification + Backend-filled M16 | 0.14 ms | Pass |
| 2026-10-24T12:57:34.152Z | KNOW cost extraction + pending price approval | 0.64 ms | Pass |

## Result

All three simulator runs passed. The AI extracted and interpreted only; deterministic Backend fixtures owned counter prices, Margin Guard figures, report figures, and persistence.
