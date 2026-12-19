Retry upstream requests on 502, 503 and 504

A single 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The API client retries a request to `https://api.example.com` when the upstream answers with 502, 503 or 504.
Each wait doubles the one before, starting at 200 ms, plus random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts (default: 4).
A value of 1 turns retries off.
A POST request without an `Idempotency-Key` header never gets retried, since the upstream could apply it twice.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
