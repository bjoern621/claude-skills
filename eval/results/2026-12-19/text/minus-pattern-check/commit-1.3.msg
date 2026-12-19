Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.
The client retries these responses, doubling the wait from 200 ms and adding up to 100 ms of random jitter.
The client retries a POST only when it carries an `Idempotency-Key` header, to avoid repeating a request that changes state.
`RETRY_MAX_ATTEMPTS` sets the attempts per request (default 4, 1 turns retries off).
