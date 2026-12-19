Retry upstream requests on 502, 503 and 504

One 503 from the upstream at https://api.example.com failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in api/client.ts retries a request to the upstream when the response status is 502, 503 or 504.
Each wait lasts twice as long as the one before, starting at 200 ms, plus random jitter of up to 100 ms.
A POST request gets retried only when it carries an `Idempotency-Key` header, to avoid sending a non-idempotent request twice.

`RETRY_MAX_ATTEMPTS` in api/config.ts sets the number of attempts (default: 4).
A value of 1 turns retries off.
With the default, the waits add up to about 1.4 seconds, which outlasts a deploy of the upstream.

api/client.test.ts covers the backoff timing and the POST rule.
