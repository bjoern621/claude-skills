Retry upstream 502, 503 and 504 responses with backoff

One 503 from the upstream failed the user's checkout at once.
The upstream at `https://api.example.com` returns 503 for about a second while it deploys.

The client in `api/client.ts` retries a request that gets a 502, 503 or 504.
Each wait doubles the one before, starting at 200 ms, plus random jitter of up to 100 ms.
The client retries a POST only when it carries an `Idempotency-Key` header, to avoid sending a non-idempotent request twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts per request (default: 4).
A value of 1 turns retries off.

`api/client.test.ts` covers the backoff timing and the POST rule.
