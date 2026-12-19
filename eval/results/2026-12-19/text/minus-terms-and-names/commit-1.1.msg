Retry upstream requests on 502, 503 and 504

The upstream returns 503 for about a second while it deploys, which failed the user's checkout at once.
The client retries a 502, 503 or 504 from `https://api.example.com`, doubling the wait from 200 ms and adding up to 100 ms of random jitter.
The client retries a POST only when it carries an `Idempotency-Key` header.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts (default 4).
A value of 1 turns retries off.
