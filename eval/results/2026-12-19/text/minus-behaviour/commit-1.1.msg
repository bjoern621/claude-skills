Retry upstream requests on 502, 503 and 504

Before this change, the 503 that the upstream returns for about a second while it deploys failed the user's checkout at once.
Each retry waits twice as long as the one before, starting at 200 ms, plus random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default 4).
A value of 1 turns retries off.
A POST request gets retried only with an `Idempotency-Key` header, to avoid repeating a write that the upstream already applied.
