Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request to the upstream on a 502, 503 or 504 response.
Each wait doubles the one before, starting at 200 ms, plus random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default 4).
A value of 1 turns retries off.
The client retries a POST request only when it carries an `Idempotency-Key` header, to avoid repeating a write that the upstream already applied.

Tests cover the backoff timing and the POST rule.
