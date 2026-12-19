Retry upstream requests on 502, 503 and 504

The upstream at `https://api.example.com` answers 503 for about a second while it deploys.
One such response failed the user's checkout at once.
The client in `api/client.ts` retries a request on 502, 503 or 504.
It waits 200 ms before the first retry and doubles the wait before each later one, adding random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts, the first request included (default 4).
A value of 1 turns retries off.
The client retries a POST only when it carries an `Idempotency-Key` header.
Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
