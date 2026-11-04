# Day 18 transcription confirmation

| Evidence | Result |
| --- | --- |
| Live Groq short audio request | Pass; 481 ms; correct transcript |
| Raw representative set | 4/7 (57.1%); below >85% target |
| Pipeline-normalized interpretation | 6/7 (85.7%); separate downstream measure |
| 30-second latency | Open; test asset missing |
| Provider-failure M18 path | Pass |

The Day 18 raw transcription gate is **not passed**. The normalized score is retained because it demonstrates downstream resilience, not because it changes the raw KPI.
