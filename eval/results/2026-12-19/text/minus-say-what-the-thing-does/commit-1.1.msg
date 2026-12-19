Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in `api/client.ts` retries a request to `https://api.example.com` on a 502, 503 or 504 response.
Each retry waits twice as long as the one before it, starting at 200 ms, plus random jitter of up to 100 ms.
A POST gets retried only when it carries an `Idempotency-Key` header, since repeating a POST without one could apply it twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.

`api/client.test.ts` covers the backoff timing and the POST rule.
