Retry upstream requests on 502, 503 and 504

A deploy of the upstream returns 503 for about a second, which failed the user's checkout at once.
The client retries requests to `https://api.example.com` on 502, 503 and 504, doubling the wait from 200 ms and adding up to 100 ms of random jitter.
A POST without an `Idempotency-Key` header fails without a retry.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.
