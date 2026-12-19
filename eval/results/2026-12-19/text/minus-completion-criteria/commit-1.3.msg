Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in `api/client.ts` retries requests to `https://api.example.com` on a 502, 503 or 504.
The first retry waits 200 ms.
Each later retry waits twice as long as the one before.
Every wait adds random jitter of up to 100 ms.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts (default 4).
A value of 1 turns retries off.

A POST request gets retried only with an `Idempotency-Key` header, since a retried POST without one could place an order twice.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
