Retry upstream requests on 502, 503 and 504

The upstream returns 503 for about a second while it deploys.
One such 503 failed the user's checkout at once.
The client retries a request on 502, 503 or 504 and doubles the wait before each retry, with random jitter added.
The client retries a POST request only when it carries an `Idempotency-Key` header, to avoid running a non-idempotent request twice.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts, with 1 turning retries off.
