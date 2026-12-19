Retry upstream requests on 502, 503 and 504

The upstream at `https://api.example.com` returns 503 for about a second while it deploys.
One 503 failed the user's checkout at once.
The API client retries a request whose response carries status 502, 503 or 504.
The first wait lasts 200 ms, each later wait twice the one before, plus up to 100 ms of random jitter.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.
The client retries a POST request only when it carries an `Idempotency-Key` header.
Retrying a POST without one would repeat its side effect upstream.
Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
