Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once. The
upstream returns 503 for about a second while it deploys.

The API client retries a request to the upstream on a 502, 503 or 504.
Each wait doubles from 200 ms, plus up to 100 ms of random jitter.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default 4). A value
of 1 turns retries off.

The client retries a POST only when it carries an `Idempotency-Key`
header, to avoid repeating its side effect. Tests cover the backoff
timing and the POST rule.
