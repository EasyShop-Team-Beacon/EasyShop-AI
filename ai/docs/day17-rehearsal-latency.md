# Day 17 rehearsal latency

| Measure | Observed | Target | Result |
| --- | ---: | ---: | --- |
| Slowest local rehearsal AI step | 23.24 ms | <5,000 ms | Pass |
| Local paced-load text p95 | 15.46 ms | <5,000 ms | Pass |
| Live Groq text smoke request | 1,263 ms | <5,000 ms | Pass |
| Live Groq short audio smoke request | 481 ms | informational | Pass |
| 30-second voice note | Not measured; asset missing | <10,000 ms | Open |
| Local report classification/render | 1.05 ms | <5,000 ms | Pass |

Quota headroom is sufficient for demo scale. These local fixture times exclude WhatsApp, network, deployed Backend and database latency.
