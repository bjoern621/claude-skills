Retry upstream requests on 502, 503 and 504

The upstream returns 503 for about a second while it deploys.
One 503 failed the user's checkout at once.

The client retries a request to `https://api.example.com` on a 502, 503 or 504 response.
The first retry waits 200 ms.
Each later retry waits twice as long as the one before.
Every wait adds a random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.

A POST request gets retried only when it carries an `Idempotency-Key` header.
Retrying a POST without one would run it twice upstream.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
