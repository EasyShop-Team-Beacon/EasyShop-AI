# Day 9 LIST → SELL → KNOW simulator runs

**Run date:** 2026-12-01T04:26:03.471Z
**Instruction model configuration:** openai/gpt-oss-20b
**Speech model configuration:** whisper-large-v3-turbo
**Environment:** local integration simulator with production AI code and deterministic Backend fixtures

> Scope note: these runs prove the AI half and the agreed hand-offs. They do not claim that the separately owned deployed Backend, catalog, payment, or WhatsApp paths were exercised.

## English run

| Timestamp | Step | AI response time | Result |
| --- | --- | ---: | --- |
| 2026-12-01T04:26:03.446Z | LIST extract + read-back | 73.57 ms | Pass |
| 2026-12-01T04:26:03.450Z | LIST explicit confirmation + save | 1.76 ms | Pass |
| 2026-12-01T04:26:03.452Z | SELL first offer interpreted; Backend counter fixture | 1.67 ms | Pass |
| 2026-12-01T04:26:03.452Z | SELL second offer interpreted; Backend acceptance fixture | 0.65 ms | Pass |
| 2026-12-01T04:26:03.458Z | KNOW report classification + Backend-filled M16 | 6.09 ms | Pass |
| 2026-12-01T04:26:03.463Z | KNOW cost extraction + pending price approval | 4.25 ms | Pass |

## Pidgin run

| Timestamp | Step | AI response time | Result |
| --- | --- | ---: | --- |
| 2026-12-01T04:26:03.464Z | LIST extract + read-back | 1.68 ms | Pass |
| 2026-12-01T04:26:03.465Z | LIST explicit confirmation + save | 0.63 ms | Pass |
| 2026-12-01T04:26:03.465Z | SELL first offer interpreted; Backend counter fixture | 0.09 ms | Pass |
| 2026-12-01T04:26:03.465Z | SELL second offer interpreted; Backend acceptance fixture | 0.25 ms | Pass |
| 2026-12-01T04:26:03.466Z | KNOW report classification + Backend-filled M16 | 0.79 ms | Pass |
| 2026-12-01T04:26:03.470Z | KNOW cost extraction + pending price approval | 3.54 ms | Pass |

## Mixed run

| Timestamp | Step | AI response time | Result |
| --- | --- | ---: | --- |
| 2026-12-01T04:26:03.470Z | LIST extract + read-back | 0.40 ms | Pass |
| 2026-12-01T04:26:03.470Z | LIST explicit confirmation + save | 0.21 ms | Pass |
| 2026-12-01T04:26:03.470Z | SELL first offer interpreted; Backend counter fixture | 0.07 ms | Pass |
| 2026-12-01T04:26:03.470Z | SELL second offer interpreted; Backend acceptance fixture | 0.05 ms | Pass |
| 2026-12-01T04:26:03.471Z | KNOW report classification + Backend-filled M16 | 0.14 ms | Pass |
| 2026-12-01T04:26:03.471Z | KNOW cost extraction + pending price approval | 0.92 ms | Pass |

## Result

All three simulator runs passed. The AI extracted and interpreted only; deterministic Backend fixtures owned counter prices, Margin Guard figures, report figures, and persistence.
