Retry upstream requests on gateway errors

A single 503 from the upstream failed the user's checkout at once.
The upstream answers 503 for about a second while it deploys.

The client retries a request that the upstream answers with 502, 503 or 504.
Each wait doubles the one before it and adds random jitter to avoid many clients retrying in step.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts.
A value of 1 turns retries off.
A POST must carry an `Idempotency-Key` header to be retried, since repeating it without one would repeat its side effects.

Tests cover the backoff timing and the POST rule.
