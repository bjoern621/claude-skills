Retry upstream requests on 502, 503 and 504

A single 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in `api/client.ts` retries a request when the upstream answers 502, 503 or 504.
The first retry waits 200 ms, and each further retry waits twice as long as the one before.
Every wait adds random jitter of up to 100 ms.
The client retries a POST request only when it carries an `Idempotency-Key` header, since repeating any other POST would run its action twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.

`api/client.test.ts` covers the backoff timing and the POST rule.
