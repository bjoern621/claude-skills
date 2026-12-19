Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in `api/client.ts` retries a request to the upstream that gets a 502, 503 or 504.
Each wait doubles the one before it, starting at 200 ms, plus random jitter of up to 100 ms.
The client retries a POST request only when it carries an `Idempotency-Key` header.
Retrying a POST without the header would risk running its action twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
