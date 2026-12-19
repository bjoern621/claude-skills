Retry upstream requests on gateway errors

One 503 from the upstream service failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client now retries a request that fails with 502, 503 or 504.
The wait before each retry doubles, plus random jitter to avoid retries from many clients arriving together.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts.
A value of 1 turns retries off.

The client retries a POST request only when it carries an `Idempotency-Key` header, since repeating a POST without one would run its effect twice.

Tests cover the backoff timing and the POST rule.
