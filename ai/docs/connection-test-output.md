# Groq connection test output

**Run date/time (Africa/Lagos):** 2026-10-22 22:57 WAT

**Command:** `npm run test:connection`

**Test asset:** `ai/test-assets/connection-sample.ogg` (OGG/Opus, 2.8955
seconds)

**Result:** PASS

No API key or authorization header appears in this evidence.

## Day 2 verification rerun

**Run date/time (Africa/Lagos):** 2026-10-22 23:21 WAT

**Result:** PASS

```text
[text] model=openai/gpt-oss-20b latency_ms=1099
[text] raw_response={"id":"chatcmpl-3e34cc7c-84f4-4ed1-9aaa-851f728ad675","object":"chat.completion","created":1792707669,"model":"openai/gpt-oss-20b","choices":[{"index":0,"message":{"role":"assistant","content":"{\"intent\":\"STOCK_QUERY\",\"product\":\"black shirts\"}","reasoning":"The user says: \"Return only JSON with intent STOCK_QUERY and product black shirts.\" They want a JSON output. The intent is STOCK_QUERY, product is black shirts. So we need to output JSON with keys: intent and product. Probably something like {\"intent\":\"STOCK_QUERY\",\"product\":\"black shirts\"}. They said \"Return only JSON\". So no explanation. Just JSON. Ensure it's valid JSON. Probably no extra keys. So output that."},"logprobs":null,"finish_reason":"stop"}],"usage":{"queue_time":0.064328575,"prompt_tokens":83,"prompt_time":0.005550754,"completion_tokens":113,"completion_time":0.118765974,"total_tokens":196,"total_time":0.124316728,"completion_tokens_details":{"reasoning_tokens":92}},"usage_breakdown":null,"system_fingerprint":"fp_565badff47","x_groq":{"id":"req_01m5jv8bgqekjajjsyk7hp070h","seed":173765804},"service_tier":"on_demand"}
[audio] model=whisper-large-v3-turbo latency_ms=1055
[audio] raw_response={"text":" How many black shirts do I have left?"}
[429 handler: simulated deterministic handler check] Retry after 2 second(s) when allowed.
[429 handler] Otherwise use capped exponential backoff with jitter, then the rule-based fallback.
[malformed] raw_error={"status":400,"name":"Error","message":"400 'messages' : minimum number of items is 1"}
[fallback] enabled=true mode=rule-based
[fallback] malformed or invalid provider requests are not retried.
```

This rerun used the same reviewed script and OGG/Opus asset. No credential or
authorization header appears in the captured responses.

## Captured output

```text
[text] model=openai/gpt-oss-20b latency_ms=1116
[text] raw_response={"id":"chatcmpl-f9a1e56d-4396-4cb4-9639-d9c9c93f2f8c","object":"chat.completion","created":1792706259,"model":"openai/gpt-oss-20b","choices":[{"index":0,"message":{"role":"assistant","content":"{\"intent\":\"STOCK_QUERY\",\"product\":\"black shirts\"}","reasoning":"The user says: \"Return only JSON with intent STOCK_QUERY and product black shirts.\" They want a JSON output. The intent is STOCK_QUERY, product is black shirts. So we need to output JSON with keys: intent and product. Probably something like {\"intent\":\"STOCK_QUERY\",\"product\":\"black shirts\"}. They said \"Return only JSON\". So no explanation. Just JSON. Ensure it's valid JSON. Probably no trailing commas. So output that."},"logprobs":null,"finish_reason":"stop"}],"usage":{"queue_time":0.207161624,"prompt_tokens":83,"prompt_time":0.003960193,"completion_tokens":113,"completion_time":0.128810944,"total_tokens":196,"total_time":0.132771137,"completion_tokens_details":{"reasoning_tokens":92}},"usage_breakdown":null,"system_fingerprint":"fp_5979a0e1b7","x_groq":{"id":"req_01m5jsx9w0egj8rnj5dhst6efb","seed":651188428},"service_tier":"on_demand"}
[audio] model=whisper-large-v3-turbo latency_ms=393
[audio] raw_response={"text":" How many black shirts do I have left?","x_groq":{"id":"req_01m5jsxae1enprmqf9x0hkvta5"}}
[429 handler: simulated deterministic handler check] Retry after 2 second(s) when allowed.
[429 handler] Otherwise use capped exponential backoff with jitter, then the rule-based fallback.
[malformed] raw_error={"status":400,"name":"Error","message":"400 'messages' : minimum number of items is 1"}
[fallback] enabled=true mode=rule-based
[fallback] malformed or invalid provider requests are not retried.
```

## Interpretation

- **Text happy path:** the configured instruction model returned the requested
  stock-query JSON.
- **Audio happy path:** the configured speech model correctly transcribed the
  generated test sentence.
- **429 path:** a deterministic simulated 429 exercised the same handler used
  for live requests and printed `retry-after`, exponential-backoff, jitter, and
  rule-based-fallback guidance without deliberately exhausting the team quota.
- **Malformed request:** Groq returned HTTP 400 for an empty message list. The
  script did not retry the invalid request and printed the configured fallback.
