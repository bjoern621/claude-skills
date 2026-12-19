Retry upstream requests on 502, 503 and 504

A single 503 from the upstream at https://api.example.com failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in `api/client.ts` retries a request whose response carries a 502, 503 or 504.
Each wait doubles the one before, starting at 200 ms, plus random jitter of up to 100 ms.
The client retries a POST request only when it carries an `Idempotency-Key` header, to avoid sending a write twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts per request (default 4).
A value of 1 turns retries off.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
