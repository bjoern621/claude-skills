Retry upstream requests on 502, 503 and 504

The upstream at https://api.example.com returns 503 for about a second while it deploys.
One such response failed the user's checkout at once.

The client in `api/client.ts` retries a request that gets 502, 503 or 504 from the upstream.
Each wait doubles the one before, starting at 200 ms, plus up to 100 ms of random jitter.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts (default: 4).
To turn retries off, set it to 1.

The client retries a POST only when it carries an `Idempotency-Key` header, since a repeated POST without the key could run twice on the upstream.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
