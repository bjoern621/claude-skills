Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.
The client retries a 502, 503 or 504 with exponential backoff and random jitter.
A POST gets retried only when it carries an `Idempotency-Key` header, to avoid running a non-idempotent request twice.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts.
A value of 1 turns retries off.
