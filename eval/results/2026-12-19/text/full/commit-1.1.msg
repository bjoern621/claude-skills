Retry upstream requests on 502, 503 and 504

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request to the upstream on a 502, 503 or 504.
The first wait lasts 200 ms.
Each later wait doubles the one before.
Random jitter of up to 100 ms adds to each wait.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.
The client retries a POST request only when it carries an `Idempotency-Key` header, to avoid running a non-idempotent request twice.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
