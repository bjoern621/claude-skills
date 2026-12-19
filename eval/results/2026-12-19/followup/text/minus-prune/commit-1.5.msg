Retry upstream requests on gateway errors

A single 503 from the upstream failed the user's checkout at once.
The upstream answers 503 for about a second while it deploys.

The client retries a request whose response carries a 502, 503 or 504 status.
Each wait doubles the one before it, plus random jitter to keep clients from retrying in step.
The client retries a POST only when it carries an `Idempotency-Key` header, since repeating it without one would repeat its side effect.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts.
To turn retries off, set it to 1.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
