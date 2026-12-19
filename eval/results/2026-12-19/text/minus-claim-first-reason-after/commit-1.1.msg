Retry upstream requests on 502, 503 and 504

The upstream at api.example.com returns 503 for about a second while it deploys.
A single 503 failed the user's checkout at once.

The API client retries a request to the upstream on a 502, 503 or 504 response.
Each retry waits twice as long as the one before, starting at 200 ms, plus random jitter of up to 100 ms.
The client retries a POST request only when it carries an `Idempotency-Key` header.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default: 4).
A value of 1 turns retries off.

Tests cover the backoff timing and the POST rule.
