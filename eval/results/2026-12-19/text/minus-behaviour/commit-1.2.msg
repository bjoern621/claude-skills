Retry upstream requests on 502, 503 and 504

The upstream service at `https://api.example.com` returns 503 for about a second while it deploys.
One such response failed the user's checkout at once.

`api/client.ts` retries a request to the upstream on a 502, 503 or 504 response.
The first retry waits 200 ms.
Each later retry waits twice as long as the one before.
Every wait adds random jitter of up to 100 ms.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default: 4).
A value of 1 turns retries off.

A POST request gets retried only when it carries an `Idempotency-Key` header, to avoid sending a non-idempotent request twice.

`api/client.test.ts` covers the backoff timing and the POST rule.
