Retry upstream requests on 502, 503, or 504

One 503 from the upstream at https://api.example.com failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client in api/client.ts retries a request that gets a 502, 503, or 504.
Each retry waits twice as long as the one before, starting at 200 ms, plus random jitter of up to 100 ms.
With the default of 4 attempts, the waits add up to about 1.4 s, which outlasts a deploy.
RETRY_MAX_ATTEMPTS in api/config.ts sets the number of attempts.
A value of 1 turns retries off.

The client retries a POST request only when it carries an Idempotency-Key header.
Retrying a POST without that key would risk running it twice on the upstream.

Tests in api/client.test.ts cover the backoff timing and the POST rule.
