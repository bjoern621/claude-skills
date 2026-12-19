Retry upstream requests on 502, 503 and 504

One 503 from the upstream service failed the user's checkout at once.
The upstream service returns 503 for about a second while it deploys.

The client in `api/client.ts` retries requests to `https://api.example.com` on 502, 503 and 504.
Each retry waits twice as long as the one before, starting at 200 ms.
The client adds random jitter of up to 100 ms to each wait.
A POST request gets retried only with an `Idempotency-Key` header, since the upstream service could otherwise apply it twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the attempts per request, the first one included, with a default of 4.
A value of 1 turns retries off.

`api/client.test.ts` covers the backoff timing and the POST rule.
