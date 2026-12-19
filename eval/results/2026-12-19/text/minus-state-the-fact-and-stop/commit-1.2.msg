Retry upstream requests on 502, 503 and 504

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request when the upstream answers 502, 503 or 504.
The first retry waits 200 ms.
Each retry after it waits twice as long as the one before.
Every wait adds random jitter of up to 100 ms.

A POST request gets retried only when it carries an `Idempotency-Key` header.
Retrying a POST without one would run the request twice on the upstream.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts, 4 by default.
A value of 1 turns retries off.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
