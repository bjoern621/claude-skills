Retry upstream requests on gateway errors

A single 503 from the upstream, which it returns for about a second during each deploy, failed the user's checkout at once.
The client now retries a request on 502, 503 or 504, doubling the wait from 200 ms each time with up to 100 ms of random jitter.
The client retries a POST only when it carries an `Idempotency-Key` header, to avoid applying it twice.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts.
A value of 1 turns retries off.
