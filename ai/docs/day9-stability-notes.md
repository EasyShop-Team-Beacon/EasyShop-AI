# Day 9 AI stability notes

**Date:** 2026-10-24 (Africa/Lagos)

| Risk | Stabilisation | Automated evidence | Result |
| --- | --- | --- | --- |
| Concurrent messages from one seller | Per-seller queue serialises work; a second flow cannot replace the pending flow | `concurrent messages from one seller are serialised without replacing pending state` | Pass |
| Concurrent duplicate inbound ID | In-flight promise is shared before any provider/API work begins | `concurrent duplicate confirmations execute the mutation once` | Pass |
| Duplicate voice inbound ID | Transcription and downstream processing share the same in-flight result | `concurrent voice duplicates transcribe and process only once` | Pass |
| Concurrent buyer messages | Buyer interpretation is stateless and returns a new immutable result per message | `concurrent buyer messages remain independent` plus three Day 9 simulator runs | Pass |
| Stale Yes after 30 minutes | Pending state is isolated per seller and expires before persistence | existing list/KNOW expiry tests | Pass |
| Provider unavailable | Provider exceptions enter deterministic rules/templates and every request receives a response | provider-down and combined STT/model outage tests | Pass |

The service now deduplicates before transcription, classification, or persistence. Results are cached only after completion; a failed in-flight request is removed so a legitimate retry can run. Seller queues are independent, so one seller does not block another.

Backend still owns webhook-level deduplication and distributed locking across multiple service processes. The AI service guarantees process-local single execution and state isolation.
