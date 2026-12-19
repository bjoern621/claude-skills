Retry upstream 502, 503 and 504 responses with backoff

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request that gets a 502, 503 or 504.
The first retry waits 200 ms and each later retry twice as long as the one before.
Each wait adds up to 100 ms of random jitter.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default 4).
A value of 1 turns retries off.
With the default, the retries span about 1.4 s, which outlasts the 503s of a deploy.

The client retries a POST only when it carries an `Idempotency-Key` header, to avoid the upstream applying a POST twice.

Tests cover the backoff timing and the POST rule.
