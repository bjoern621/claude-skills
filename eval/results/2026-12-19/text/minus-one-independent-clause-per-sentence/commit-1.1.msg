Retry upstream requests on 502, 503 and 504

A single 503 from the upstream failed the user's checkout at once.
The upstream answers 503 for about a second while it deploys.

The client in `api/client.ts` retries requests to `https://api.example.com` on a 502, 503 or 504 response.
The first retry waits 200 ms.
Each retry after it doubles the wait.
Every wait adds random jitter of up to 100 ms.
A POST request without an `Idempotency-Key` header fails on the first error, since a retry could make the upstream run it twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the attempts per request (default 4).
A value of 1 turns retries off.

`api/client.test.ts` covers the backoff timing and the POST rule.
