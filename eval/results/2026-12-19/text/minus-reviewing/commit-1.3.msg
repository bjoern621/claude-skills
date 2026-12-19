Retry upstream requests on 502, 503 and 504

One 503 from the upstream at https://api.example.com failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

`api/client.ts` retries a request when the upstream answers 502, 503 or 504.
Each retry waits twice as long as the one before, starting at 200 ms, plus random jitter of up to 100 ms.
The client skips the retry for a POST without an `Idempotency-Key` header, since the upstream could run that request twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.

`api/client.test.ts` covers the backoff timing and the POST rule.
