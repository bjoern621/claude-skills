Retry upstream requests on 502, 503 and 504

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in `api/client.ts` retries a request when the upstream answers 502, 503 or 504.
Each wait doubles the one before, starting at 200 ms, plus random jitter of up to 100 ms.
The client retries a POST request only when it carries an `Idempotency-Key` header, to avoid repeating a write that the upstream already applied.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts, 4 by default.
A value of 1 turns retries off.

`api/client.test.ts` covers the backoff timing and the POST rule.
