Retry upstream requests on 502, 503 and 504

The upstream service at `api.example.com` returns 503 for about a second while it deploys.
A checkout that hit that window failed at once.
The client retries a request on 502, 503 or 504 after a delay that starts at 200 ms and doubles with each attempt, plus up to 100 ms of random jitter.
It retries a POST only when the POST carries an `Idempotency-Key` header.
`RETRY_MAX_ATTEMPTS` caps the attempts per request (default: 4, with 1 turning retries off).
