Retry upstream requests on 502, 503 and 504

The upstream at api.example.com returns 503 for about a second while it
deploys. One such response failed the user's checkout at once.

The client retries a request when the upstream answers with 502, 503 or
504. Each retry waits twice as long as the one before, starting at
200 ms, plus random jitter of up to 100 ms.

The client retries a POST request only when it carries an
`Idempotency-Key` header, to avoid running a non-idempotent request
twice.

`RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts
(default 4). A value of 1 turns retries off.

Tests cover the backoff timing and the POST rule.
