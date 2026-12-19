Retry upstream requests on gateway errors

A checkout failed at once on a single 503 from the upstream, which returns 503 for about a second while it deploys.
The client now retries a request that gets a 502, 503 or 504, doubling the wait before each retry and adding random jitter.
The client retries a POST only when it carries an `Idempotency-Key` header, since repeating a POST without one could apply it twice.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts per request.
To turn retries off, set it to 1.
