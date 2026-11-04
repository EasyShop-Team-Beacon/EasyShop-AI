# AI provider policy

## Provider and SDK

- EasyShop uses **Groq** for the Day 2 AI provider path.
- The OpenAI-compatible base URL is configured centrally as
  `https://api.groq.com/openai/v1`.
- Runtime calls use the official `openai` JavaScript SDK against that
  OpenAI-compatible endpoint.
- Application code imports the base URL and model identifiers from
  `ai/config/models.js`; provider values are not duplicated in application
  code.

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

- Send only the minimum input required for the current task: the current
  message text or the current audio clip plus the minimum conversation state
  needed to resolve that request.
- Do not place complete sales ledgers, debt books, customer histories, full
  financial records, or unrelated messages in a provider prompt.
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

- Structured AI request logging is enabled with `LOG_AI_REQUESTS = true`.
- Log task, configured model label, latency, status, token usage when available,
  retry count, timestamp, and a correlation ID.
- Redact credentials and minimize or hash user content. Do not log raw audio,
  complete messages, sensitive business values, or provider authorization data.
- Connection-test output must be reviewed for sensitive content before commit.

## Groq data handling review

**Checked:** 2026-10-22 (Africa/Lagos) against Groq's official
[Your Data in GroqCloud](https://console.groq.com/docs/your-data) documentation.

- Usage metadata is always collected, but Groq states that it does not contain
  customer inputs or outputs.
- Customer inputs and outputs from inference requests are not retained by
  default. Groq may temporarily retain them for platform reliability or abuse
  investigations for up to 30 days.
- Organization administrators can enable Zero Data Retention (ZDR). Under ZDR,
  Groq states that customer data is not retained for reliability or abuse
  monitoring; features that depend on retention are disabled.
- Retained customer data is stored in United States Google Cloud Platform
  buckets. This cross-border location must be included in the product's privacy
  and legal review before a pilot.
- The reviewed page does not make a separate model-training commitment. Do not
  infer one from the retention statements; obtain a contractual or official
  policy answer before sending production customer data.
- EasyShop must continue data minimisation even if ZDR is enabled. Confirm the
  organization's Data Controls setting before a pilot and record any change to
  the reviewed policy.

## Change control

Provider and model changes require a focused pull request, updated limits
evidence, a connection smoke test, and track-lead review.

Recheck Groq's current data-use, retention, training, and deletion policy before
any pilot. Record the new review date and any required product or legal
controls; do not assume the policy is unchanged from this review.
