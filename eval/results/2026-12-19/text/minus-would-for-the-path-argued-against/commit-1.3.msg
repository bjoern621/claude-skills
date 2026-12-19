Retry upstream requests on 502, 503 and 504

The upstream at `https://api.example.com` returns 503 for about a second while it deploys.
One such response failed the user's checkout at once.

The API client retries a request after a 502, 503 or 504 response.
Each wait doubles the one before it, starting at 200 ms, plus random jitter of up to 100 ms.
The client retries a POST request only when it carries an `Idempotency-Key` header, since a retry without one could run the same write twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
