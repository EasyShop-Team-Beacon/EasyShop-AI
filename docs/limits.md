# Service limits

This document records the service limits that affect EasyShop. Verify every
value against the relevant provider console and record when it was checked.
Never add API keys, access tokens, account identifiers, or screenshots that may
contain credentials.

## Groq

**Owner:** AI Track Lead (Adedoyin Samson)  
**Status:** Verified against the Groq **Limits**, **Models**, and **Rate Limits**
pages  
**Verified by / date / time (Africa/Lagos):** Adedoyin Samson / 2026-10-12 /
00:03 WAT

### Speech-to-text model

| Item | Console-verified value |
| --- | --- |
| Exact model name | `whisper-large-v3-turbo` |
| Requests per minute | 20 |
| Requests per day | 2,000 |
| Audio seconds per hour | 7,200 |
| Audio seconds per day | 28,800 |

### Instruction models

| Exact model name | Requests per minute | Requests per day | Tokens per minute | Tokens per day |
| --- | ---: | ---: | ---: | ---: |
| `openai/gpt-oss-20b` | 30 | 1,000 | 8,000 | 200,000 |
| `openai/gpt-oss-120b` | 30 | 1,000 | 8,000 | 200,000 |

### Recommended extraction model

Use `openai/gpt-oss-20b` as the primary intent-classification and
entity-extraction model because it is a production model with approximately
twice the listed token speed of the 120B model and is well suited to this
constrained structured-output task. Keep `openai/gpt-oss-120b` as the fallback
for harder or ambiguous inputs.

### HTTP 429 handling

- Groq returns HTTP `429 Too Many Requests` when an organization-level limit is
  exceeded.
- Honor the provider's `retry-after` response header (seconds) when it is
  present on a 429 response.
- Otherwise retry transient failures using capped exponential backoff with
  jitter.
- Cap retry attempts and switch to the configured rule-based fallback when the
  retry budget is exhausted.
- Do not retry invalid requests or authentication failures.

The limits above are organization-level limits and may change. Re-check the
Groq console before changing model configuration or beginning a pilot.

## Meta WhatsApp

**Owner:** Backend  
**Status:** Pending Backend input

Backend should record the console-verified WhatsApp limits, the date and time
checked, and any retry or throttling guidance here.

## Cloudinary and Render

**Owner:** Backend  
**Status:** Pending Backend input

Backend should record the console-verified Cloudinary and Render limits, the
date and time checked, and any operational guidance here.
