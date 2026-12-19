Retry upstream requests on 502, 503 and 504

The upstream at `https://api.example.com` answers 503 for about a second while it deploys.
One 503 in that second failed the user's checkout at once.
The client in `api/client.ts` retries a request that gets 502, 503 or 504 from the upstream.
The first retry waits 200 ms, each later one twice as long as the one before.
Every wait adds random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default: 4).
A value of 1 turns retries off.
A POST gets retried only when it carries an `Idempotency-Key` header, since a retry without one would run the request twice.
Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
