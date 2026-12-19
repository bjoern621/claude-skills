Retry upstream requests on 502, 503 and 504

A single 503 from the upstream at https://api.example.com failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in `api/client.ts` retries a request that gets a 502, 503 or 504 response.
The first retry waits 200 ms.
Each later retry waits twice as long as the one before.
Every wait adds random jitter of up to 100 ms.
A POST request gets retried only when it carries an `Idempotency-Key` header, to avoid applying one request twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the attempts per request (default 4).
A value of 1 turns retries off.

`api/client.test.ts` covers the backoff timing and the POST rule.
