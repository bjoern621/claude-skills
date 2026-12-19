Retry upstream requests on 502, 503 and 504

The upstream service returns 503 for about a second while it deploys.
One such response failed the user's checkout at once.
The client retries a request that receives a 502, 503 or 504 response.
Each wait doubles the one before and adds random jitter.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts.
A value of 1 turns retries off.
The client retries a POST request only when it carries an `Idempotency-Key` header, since a repeated POST without one could run its side effect twice.
Tests cover the backoff timing and the POST rule.
