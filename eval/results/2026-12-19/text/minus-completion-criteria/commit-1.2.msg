Retry upstream requests on 502, 503 and 504

One 503 from the upstream at https://api.example.com failed a checkout at once.
The upstream returns 503 for about a second during each deploy.
Requests to the upstream now retry on 502, 503 and 504.
Each retry waits twice as long as the one before, starting at 200 ms, plus random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the attempts per request (default: 4).
A value of 1 turns retries off.
A POST request retries only when it carries an `Idempotency-Key` header, to avoid repeating a write that the upstream already applied.
Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
