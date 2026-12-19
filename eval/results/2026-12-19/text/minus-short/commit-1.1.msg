Retry upstream 502, 503 and 504 responses with backoff

A single 503 from the upstream service at `https://api.example.com` failed the user's checkout at once.
The upstream answers 503 for about a second while it deploys.

The API client retries a request whose response carries a 502, 503 or 504.
Each wait lasts twice as long as the one before, starting at 200 ms.
The client adds random jitter of up to 100 ms to each wait.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts (default: 4).
A value of 1 turns retries off.
The client retries a POST request only when it carries an `Idempotency-Key` header, to avoid running its side effect twice.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
