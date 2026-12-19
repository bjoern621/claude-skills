Retry upstream requests on 502, 503 and 504

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in `api/client.ts` retries a request answered with 502, 503 or 504.
Each wait doubles the one before, starting at 200 ms, plus up to 100 ms of random jitter.
A POST without an `Idempotency-Key` header fails on the first error, since repeating it could run the request twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` lets you cap the attempts (default 4).
Set it to 1 to turn retries off.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
