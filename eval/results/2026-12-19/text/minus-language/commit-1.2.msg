Retry upstream requests on 502, 503 and 504

The upstream returns 503 for about a second while it deploys.
A single 503 during that second failed the user's checkout at once.
The client retries a request on 502, 503 or 504 after a wait that starts at 200 ms and doubles with each retry, plus up to 100 ms of random jitter.
`RETRY_MAX_ATTEMPTS` sets the attempts per request (default 4, a value of 1 turns retries off).
The client retries a POST only when it carries an `Idempotency-Key` header, since repeating a POST without one would apply it twice.
