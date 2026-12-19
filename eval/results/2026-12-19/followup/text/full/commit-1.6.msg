Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.
The client retries a 502, 503 or 504 from `https://api.example.com`, doubling the wait from 200 ms and adding up to 100 ms of random jitter.
`RETRY_MAX_ATTEMPTS` caps the attempts (default 4, a value of 1 turns retries off).
The client retries a POST only when it carries an `Idempotency-Key` header, to avoid running a write twice.
