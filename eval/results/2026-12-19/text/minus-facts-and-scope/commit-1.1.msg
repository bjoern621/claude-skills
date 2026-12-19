Retry upstream requests on 502, 503 and 504

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request that gets a 502, 503 or 504.
The wait before each retry doubles from 200 ms and adds up to 100 ms of random jitter.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.
A POST without an `Idempotency-Key` header goes out once, since a retry would repeat its side effect.
Tests cover the backoff timing and the POST rule.
