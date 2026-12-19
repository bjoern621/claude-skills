Retry upstream requests on 502, 503 and 504

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in `api/client.ts` retries a request that gets a 502, 503 or 504 response.
The first retry waits 200 ms, and each further wait doubles the one before.
Every wait adds random jitter of up to 100 ms.
A POST request gets retried only when it carries an `Idempotency-Key` header, since the upstream may apply a repeated POST without one twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
