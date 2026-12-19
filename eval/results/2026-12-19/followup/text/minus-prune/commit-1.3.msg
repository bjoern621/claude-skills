Retry upstream requests on gateway errors

A single 503 from the upstream failed the user's checkout at once.
The upstream answers 503 for about a second while it deploys.

The client now retries a request that fails with 502, 503 or 504.
Each wait doubles the one before and adds random jitter to keep clients from retrying in step.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts.
A value of 1 turns retries off.

The client retries a POST only when it carries an `Idempotency-Key` header, since a repeated POST without one could place an order twice.

Tests cover the backoff timing and the POST rule.
