Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.
The client retries these responses, doubling the wait from 200 ms and adding up to 100 ms of random jitter.
It retries a POST only when the request carries an `Idempotency-Key` header, to avoid repeating a write that the upstream already applied.
`RETRY_MAX_ATTEMPTS` caps the attempts (default 4).
A value of 1 turns retries off.
Tests cover the backoff timing and the POST rule.
