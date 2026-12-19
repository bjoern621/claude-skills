Retry upstream 502, 503 and 504 responses

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request to `https://api.example.com` on a 502, 503 or 504.
The first retry waits 200 ms.
Each later retry waits twice as long as the one before.
Every wait adds random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` caps the attempts (default 4).
A value of 1 turns retries off.
The client retries a POST request only when it carries an `Idempotency-Key` header, since a retry without one could repeat the write upstream.

Tests cover the backoff timing and the POST rule.
