Retry upstream requests on 502, 503 and 504

One 503, which the upstream returns for about a second during each of its deploys, failed the user's checkout at once.
The client retries such a response with a wait that doubles from 200 ms, plus up to 100 ms of random jitter.
The client retries a POST only when it carries an `Idempotency-Key` header, to avoid sending a non-idempotent request twice.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default: 4), and a value of 1 turns retries off.
Tests cover the backoff timing and the POST rule.
