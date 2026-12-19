Retry upstream requests on 502, 503 and 504

A single 503 from the upstream failed the user's checkout at once.
The upstream at `https://api.example.com` returns 503 for about a second while it deploys.

The API client retries a request to the upstream after a 502, 503 or 504 response.
Each retry waits twice as long as the one before, starting at 200 ms.
Each wait adds random jitter of up to 100 ms.
The client retries a POST request only when it carries an `Idempotency-Key` header, since a retry without one could apply the request twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.

Tests cover the backoff timing and the POST rule.
