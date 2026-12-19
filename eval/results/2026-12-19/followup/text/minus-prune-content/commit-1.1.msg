Retry upstream requests on gateway errors

One 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream answers 503 for about a second while it deploys.
Each of its deploys broke the checkouts in flight.

The client retries a request on a gateway error status such as 503.
The wait doubles with each retry and adds random jitter.
The new setting `RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts.
Setting it to 1 turns retries off.
The client retries a POST request only when it carries an `Idempotency-Key` header, to avoid repeating a write that the upstream already applied.
Tests cover the backoff timing and the POST rule.
