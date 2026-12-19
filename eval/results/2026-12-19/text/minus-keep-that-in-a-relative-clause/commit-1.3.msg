Retry upstream 502, 503 and 504 responses with backoff

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request when the upstream answers 502, 503 or 504.
Each retry waits twice as long as the one before, starting at 200 ms with up to 100 ms of random jitter.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.

The client retries a POST request only when it carries an `Idempotency-Key` header, since repeating a POST without one could apply its effect twice.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
