Retry upstream requests on 502, 503 and 504

The upstream returns 503 for about a second while it deploys.
A single 503 failed the user's checkout.

The client retries a request to the upstream after a 502, 503 or 504.
The wait before each retry doubles, starting at 200 ms, with random jitter of up to 100 ms.
A POST gets retried only when it carries an `Idempotency-Key` header, since repeating any other POST would apply it twice.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts per request (default 4).
A value of 1 turns retries off.

Tests cover the backoff timing and the POST rule.
