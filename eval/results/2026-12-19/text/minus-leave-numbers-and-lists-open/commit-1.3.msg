Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request to `https://api.example.com` when the response status is 502, 503 or 504.
The first retry waits 200 ms.
Each retry after it waits twice as long as the one before.
Every wait adds random jitter of up to 100 ms.

The client retries a POST request only when it carries an `Idempotency-Key` header.
Retrying a POST without one would repeat its side effect.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts, the first request included (default: 4).
A value of 1 turns retries off.

`api/client.test.ts` covers the backoff timing and the POST rule.
