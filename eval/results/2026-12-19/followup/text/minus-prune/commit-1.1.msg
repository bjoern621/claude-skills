Retry upstream requests on gateway errors

A single 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.
The client now retries a request that ends in 502, 503 or 504.
Each wait doubles the one before it, plus random jitter to keep clients from retrying in lockstep.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts per request.
A value of 1 turns retries off.
The client retries a POST only when it carries an `Idempotency-Key` header, since repeating a POST without one could place an order twice.
Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
