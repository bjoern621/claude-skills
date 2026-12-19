Retry upstream requests on 502, 503 and 504

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in `api/client.ts` retries a request that gets a 502, 503 or 504.
Each wait doubles the one before, starting at 200 ms, plus random jitter of up to 100 ms.
The client retries a POST only when it carries an `Idempotency-Key` header, to avoid running the same POST twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the attempts per request (default: 4).
A value of 1 turns retries off.
With the default, the waits add up to at least 1.4 s, which outlasts a deploy.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
