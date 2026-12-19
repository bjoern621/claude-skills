Retry upstream requests on 502, 503 or 504

The upstream at `https://api.example.com` answers 503 for about a second while it deploys.
A single 503 failed the user's checkout at once.

The API client retries a request whose response carries status 502, 503 or 504.
The first retry waits 200 ms.
Each later wait doubles the one before.
Every wait adds random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts (default 4).
A value of 1 turns retries off.

The client retries a POST request only when it carries an `Idempotency-Key` header, since repeating a POST without one could run its action twice.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
