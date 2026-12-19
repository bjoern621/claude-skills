Retry upstream requests on 502, 503 and 504

A single 503 from the upstream failed the user's checkout.
The upstream returns 503 for about a second while it deploys.
The client retries a request that gets a 502, 503 or 504, with exponential backoff from 200 ms and up to 100 ms of random jitter.
The client retries a POST only when it carries an `Idempotency-Key` header, to avoid repeating a write.
`RETRY_MAX_ATTEMPTS` sets the limit on attempts (default 4).
A value of 1 turns retries off.
