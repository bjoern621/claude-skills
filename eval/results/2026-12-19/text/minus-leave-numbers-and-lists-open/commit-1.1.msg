Retry upstream requests on 502, 503 and 504

The upstream at `https://api.example.com` returns 503 for about a second while it deploys.
One 503 failed the user's checkout at once.

The client retries a request after a 502, 503 or 504 response.
The first retry waits 200 ms.
Each later retry waits twice as long as the one before.
Every wait adds random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the maximum number of attempts per request, the first one included (default 4).
A value of 1 turns retries off.

The client retries a POST request only when it carries an `Idempotency-Key` header, since repeating a POST without one could run its action twice.

`api/client.test.ts` covers the backoff timing and the POST rule.
