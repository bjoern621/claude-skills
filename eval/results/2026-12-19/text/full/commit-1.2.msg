Retry upstream 502, 503 and 504 responses with backoff

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request to `https://api.example.com` on a 502, 503 or 504 response.
The first retry waits 200 ms.
Each later retry waits twice as long as the one before.
Random jitter of up to 100 ms adds to each wait.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.
With the default, the waits add up to at least 1.4 s, enough to outlast a deploy.

A POST without an `Idempotency-Key` header fails on the first error, to avoid sending a request twice that the upstream cannot deduplicate.

`api/client.test.ts` covers the backoff timing and the POST rule.
