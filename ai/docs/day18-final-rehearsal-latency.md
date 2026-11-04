# Day 18 final rehearsal latency

| Measure | Final evidence | Target | Status |
| --- | ---: | ---: | --- |
| Slowest local rehearsal AI step | 23.24 ms | <5,000 ms | Pass |
| Local paced-load text p95 | 15.46 ms | <5,000 ms | Pass |
| Live Groq text smoke request | 1,263 ms | <5,000 ms | Pass |
| Local report route/render | 1.05 ms | <5,000 ms | Pass |
| Live short audio smoke request | 481 ms | informational | Pass |
| 30-second voice note | Not measured | <10,000 ms | Open |

Provider quota use remained far below the demo ceiling. End-to-end WhatsApp/Backend/network latency is not included in local fixture measurements.
