Retry upstream requests on 502, 503 and 504

The upstream at https://api.example.com answers 503 for about a second while it deploys.
One such 503 failed the user's checkout at once.

The API client retries a request when the upstream answers 502, 503 or 504.
The first retry waits 200 ms.
Each later retry waits twice as long as the one before it, plus random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.
A POST request gets retried only when it carries an `Idempotency-Key` header, since a repeated POST without one could run its action twice.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
