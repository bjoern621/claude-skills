Retry upstream requests on 502, 503 and 504

The upstream returns 503 for about a second while it deploys.
A single 503 failed the user's checkout at once.
The client retries a request that gets 502, 503 or 504, waiting twice as long before each retry, plus random jitter.
The client retries a POST only when it carries an `Idempotency-Key` header, since repeating one without it could apply its effect twice.
`RETRY_MAX_ATTEMPTS` caps the attempts per request (a value of 1 turns retries off).
