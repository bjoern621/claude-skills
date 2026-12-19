Retry upstream requests on 502, 503 and 504

A single 503 from the upstream service failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request to the upstream when it answers 502, 503 or 504.
Each retry waits twice as long as the one before, starting at 200 ms, plus up to 100 ms of random jitter.
A POST request without an `Idempotency-Key` header fails without a retry, to avoid running it twice upstream.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default: 4).
A value of 1 turns retries off.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
