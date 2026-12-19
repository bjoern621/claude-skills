Retry upstream requests on 502, 503 and 504

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request that gets a 502, 503 or 504.
Each wait doubles the one before it, starting at 200 ms, plus random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default 4).
A value of 1 turns retries off.
The client retries a POST only when it carries an `Idempotency-Key` header, since a retry without one could run the request twice.

Tests cover the backoff timing and the POST rule.
