Retry upstream requests on 502, 503 and 504

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.
The client in `api/client.ts` retries a request whose response carries status 502, 503 or 504.
The first retry waits 200 ms.
Each retry after it waits twice as long as the one before, with up to 100 ms of random jitter.
The client retries a POST request only when it carries an `Idempotency-Key` header, since the upstream might have run the failed attempt.
The setting `RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts per request (default: 4).
A value of 1 turns retries off.
`api/client.test.ts` covers the backoff timing and the POST rule.
