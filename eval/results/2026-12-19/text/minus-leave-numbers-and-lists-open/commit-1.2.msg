Retry upstream requests on 502, 503 and 504

The upstream at https://api.example.com returns 503 for about a second while it deploys.
One such response failed the user's checkout at once.

The client in `api/client.ts` retries a request that gets a 502, 503 or 504 response.
The first retry waits 200 ms.
Each wait after it doubles, plus random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
The default waits about 1.4 s in total, longer than an upstream deploy.
A value of 1 turns retries off.

The client retries a POST request only when it carries an `Idempotency-Key` header, since the upstream could apply a POST without one twice.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
