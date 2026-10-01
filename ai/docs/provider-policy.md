# AI provider policy

## Configuration ownership

Provider URLs, model identifiers, confidence thresholds, voice-duration limits,
and fallback settings are configuration. Application code must import them from
the central configuration module.

## Secrets

- Load `GROQ_API_KEY` from the runtime environment.
- Store the real key only in the approved team secret store and deployment
  platform secret manager.
- Never place credentials in source files, documentation, chat messages,
  screenshots, test fixtures, or captured output.
- If a credential is exposed, revoke and replace it immediately, then raise the
  incident with the track lead.

## Requests and validation

- Apply explicit request timeouts and abort requests that exceed them.
- Treat provider responses as untrusted; validate status, shape, required fields,
  ranges, and expected JSON before downstream use.
- Do not persist a business record directly from a model response. Explicit user
  confirmation is required downstream.
- Do not send unnecessary personal, financial, inventory-cost, or authentication
  data to the provider.

## Rate limits and retries

- Track the current organization limits in the shared limits document.
- On HTTP 429, honor `retry-after` when present. Otherwise use capped exponential
  backoff with jitter.
- Retry only transient failures and cap the number of attempts; do not retry
  invalid requests or authentication failures.
- Prevent retry storms by failing over to the configured rule-based path when
  the retry budget is exhausted.

## Fallbacks

- Use the configured fallback model only for eligible model-level failures.
- Use the configured rule-based fallback when the provider is unavailable or the
  model path cannot produce a valid result.
- A fallback result remains subject to validation and explicit confirmation.

## Logging

- Structured AI request logging is enabled by configuration.
- Log timestamps, operation type, configured model label, latency, status, token
  usage when available, retry count, and a correlation ID.
- Redact credentials and minimize or hash user content. Do not log raw audio,
  complete messages, sensitive business values, or provider authorization data.
- Connection-test output must be reviewed for sensitive content before commit.

## Change control

Provider and model changes require a focused pull request, updated limits
evidence, a connection smoke test, and track-lead review.
