# AI security model

| Risk | Control |
| --- | --- |
| Secret exposure | environment-only credential; secret scan; `.env` ignored |
| Cross-seller data leakage | seller-scoped queues/pending maps and adapter context |
| Prompt/provider data leakage | minimum safe context; strict output allow-lists |
| Buyer learns floor/cost | buyer interpreter has no floor/cost input; reply sanitizer |
| Unauthorized mutation | read-back plus explicit confirmation; expiry/deduplication |
| PII in logs | metadata-only structured events; no message/transcript payload |
| Provider outage/429 | capped retry/backoff, deterministic fallback, safe copy |
| Voice retention | deletion on success and failure |
| Dependency compromise | lockfile plus dependency audit |

Infrastructure authorization, data export, retention enforcement and penetration testing must also be verified in the deployed Backend.
