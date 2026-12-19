Retry upstream requests on 502, 503 and 504

The upstream at `https://api.example.com` returns 503 for about a second while it deploys.
A single 503 failed the user's checkout at once.
The client in `api/client.ts` retries a request when the upstream answers 502, 503 or 504.
The first retry waits 200 ms.
Every retry after it waits twice as long as the one before.
Each wait adds random jitter of up to 100 ms.
The client retries a POST request only when it carries an `Idempotency-Key` header, since a retry could otherwise run its side effect twice.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the attempts per request, the first one included (default 4).
A value of 1 turns retries off.
Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
