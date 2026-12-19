Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request to the upstream on a 502, 503 or 504 response.
Each wait doubles the one before, with random jitter on top.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts.
A value of 1 turns retries off.
The client retries a POST request only when it carries an `Idempotency-Key` header.
Without the key, a retry could run the request twice.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
