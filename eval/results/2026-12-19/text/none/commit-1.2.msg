Retry upstream requests on 502/503/504 with exponential backoff

The upstream service at https://api.example.com returns 503 for about a
second while it deploys. Until now a single 503 failed the user's
checkout immediately.

Requests that get a 502, 503 or 504 are now retried. The first retry
waits 200 ms and each later one waits twice as long as the one before,
plus random jitter of up to 100 ms.

The new RETRY_MAX_ATTEMPTS setting caps the total number of attempts
(default 4). Setting it to 1 disables retries.

A POST is retried only when it carries an Idempotency-Key header, so a
request that is not idempotent is never sent twice.

Tests cover the backoff timing and the POST rule.
