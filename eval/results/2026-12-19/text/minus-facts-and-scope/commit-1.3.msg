Retry upstream requests on 502, 503 and 504

One 503 from the upstream service failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request after a 502, 503 or 504 response.
Each retry waits twice as long as the one before, starting at 200 ms, with up to 100 ms of random jitter.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default 4).
A value of 1 turns retries off.
A POST request gets retried only when it carries an `Idempotency-Key` header, to avoid sending a non-idempotent request twice.
Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
