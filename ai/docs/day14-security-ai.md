# Day 14 AI security check

**Checked:** 2026-10-24 (Africa/Lagos)

| Control | Evidence | Result |
| --- | --- | --- |
| No committed secrets | repository pattern scan, excluding local `.env` | Pass |
| Model literals confined to config in executable JS | executable-source scan | Pass |
| No raw database access in `/ai` | SQL/ORM scan; adapters only | Pass |
| Seller isolation | per-seller queue and concurrent tests | Pass |
| Buyer reply safety | provider-output allow-list and floor-security 10/10 | Pass |
| No PII/raw message logging | structured event scans; provider error text removed | Pass |
| 429/provider outage | capped retry then deterministic fallback | Pass |
| Dependency advisories | `npm audit --omit=dev` | 0 known vulnerabilities |

Dependabot review, ZAP/browser scanning, infrastructure secret rotation and deployed data-access verification belong to the security/Backend owners and are not proven by this repository scan.
