Retry upstream requests on 502, 503 and 504

A checkout failed on the first 503 from the upstream, which returns 503 for about a second during each deploy.
The client retries on 502, 503 and 504 and doubles the wait before each retry, from 200 ms plus up to 100 ms of random jitter.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default 4).
A value of 1 turns retries off.
The client retries a POST request only when it carries an `Idempotency-Key` header, to avoid running it twice.
