Retry upstream requests on 502, 503 and 504

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in `api/client.ts` retries a request when the upstream answers 502, 503 or 504.
The first wait lasts 200 ms.
Each later wait doubles the one before.
Every wait adds random jitter of up to 100 ms.
The client retries a POST request only when it carries an `Idempotency-Key` header, since the upstream could otherwise run it twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the attempts per request (default 4).
A value of 1 turns retries off.

`api/client.test.ts` covers the backoff timing and the POST rule.
