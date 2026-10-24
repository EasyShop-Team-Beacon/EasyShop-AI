# Day 9 model and transcription limits check

**Checked:** 2026-10-24 (Africa/Lagos)

| Resource | Verified limit | Demo assessment |
| --- | ---: | --- |
| Speech requests | 20/minute; 2,000/day | Ample headroom for a small demo |
| Speech audio | 7,200 seconds/hour; 28,800 seconds/day | Ample headroom for one-minute-or-shorter notes |
| Primary instruction model | 30 requests/minute; 1,000/day; 8,000 tokens/minute; 200,000 tokens/day | Request cap is sufficient; token window requires pacing for bulk evaluation |
| Fallback instruction model | 30 requests/minute; 1,000/day; 8,000 tokens/minute; 200,000 tokens/day | Reserved; runtime rules remain the immediate outage fallback |

## Live checks

- Text connection on 2026-10-24: 3,398 ms, inside the five-second single-request target.
- Labelled 2.8955-second audio: 381 ms and exact transcript.
- Earlier 30.0065-second voice test: 1,604 ms, inside the ten-second target.
- Report generation cannot be measured end-to-end until the live Backend report endpoint is connected; the AI classifier is not the report calculator.

## Demo mitigation

- Route deterministic confirmations, denials, cancellations and common Tier 1 phrases to local rules.
- Keep voice notes at 60 seconds or less.
- Do not run a bulk evaluation during a live demo.
- Pace non-demo evaluation traffic and honor `retry-after`; retain rule/template fallback.

The provider limits are adequate for the demo traffic pattern. The reviewed seven-note EN/PG/mixed set achieved only 4/7 raw transcription success (57.1%), so the >85% voice KPI remains open even though latency passed and normalization recovered the downstream pipeline to 6/7.
