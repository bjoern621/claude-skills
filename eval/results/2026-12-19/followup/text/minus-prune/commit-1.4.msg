Retry upstream requests on gateway errors

A single 503 from the upstream service failed the user's checkout at once.
The upstream answers with 503 for about a second while it deploys.

The client in `api/client.ts` retries a request whose response carries 502, 503 or 504.
Each wait doubles the one before, with random jitter on top to spread out the retries.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets how many attempts a request may take.
A value of 1 turns retries off.

To have a POST retried, send it with an `Idempotency-Key` header.
Retrying a POST without one would repeat its side effect on the upstream.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
