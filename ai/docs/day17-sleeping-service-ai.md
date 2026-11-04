# Day 17 sleeping-service check

**Checked:** 2026-10-24 (Africa/Lagos)

| Check | Result |
| --- | --- |
| Cold process starts and classifies/extracts | Pass: 481.45 ms local cold-process check |
| Cold-start AI latency below 5 seconds | Pass locally |
| In-flight confirmation survives AI process restart | **Fail in standalone AI service** |
| No message dropped across deployed sleep/wake | Pending deployed Backend/Render test |
| External pinger keeps service warm | Pending infrastructure proof |

The current AI service holds pending confirmation and deduplication maps in process memory. A new service instance changed `pending_before_restart=true` to `pending_after_restart=false`. Therefore the brief's sleeping-service pass condition is met only if Backend persists and rehydrates the conversation state in PostgreSQL before/after AI calls. That integration was not available here and is a demo blocker to raise with Backend.
