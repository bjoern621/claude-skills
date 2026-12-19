Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once, although the upstream returns 503 for about a second while it deploys.
The client retries a request on 502, 503 or 504, with a wait that doubles from 200 ms plus up to 100 ms of random jitter.
The client retries a POST only when it carries an `Idempotency-Key` header.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts per request (default 4).
A value of 1 turns retries off.
