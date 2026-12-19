Retry upstream requests on 502, 503 and 504

A single 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.
The client retries a request on 502, 503 or 504.
The wait doubles before each retry, starting at 200 ms, with up to 100 ms of random jitter.
A POST is retried only when it carries an `Idempotency-Key` header, to avoid repeating a write.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default 4).
A value of 1 turns retries off.
