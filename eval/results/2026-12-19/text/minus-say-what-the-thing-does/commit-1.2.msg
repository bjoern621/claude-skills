Retry upstream requests on 502, 503 and 504

One 503 from the upstream service failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The API client retries a request that gets a 502, 503 or 504 response.
Each wait lasts twice as long as the one before, starting at 200 ms.
Random jitter of up to 100 ms gets added to each wait.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.
With the default, the waits add up to about 1.4 s, longer than a deploy keeps the upstream down.

A POST gets retried only when it carries an `Idempotency-Key` header.
Without one, a repeated POST could run its action twice.

Tests cover the backoff timing and the POST rule.
