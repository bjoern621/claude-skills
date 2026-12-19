Retry upstream requests on 502, 503 and 504

The upstream service returns 503 for about a second while it deploys.
One such response failed the user's checkout at once.
The client retries these statuses with a backoff that doubles from 200 ms, plus up to 100 ms of random jitter.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default 4, a value of 1 turns retries off).
The client retries a POST only when it carries an `Idempotency-Key` header, to avoid running a non-idempotent request twice.
