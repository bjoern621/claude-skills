Retry upstream 502/503/504 responses with exponential backoff

The upstream service returns 503 for about a second while it deploys.
Until now a single 503 failed the user's checkout immediately, so every
upstream deploy broke checkouts that happened to land in that window.

Requests to the upstream are now retried when the response status is
502, 503 or 504. The first retry waits 200 ms, and each later retry
waits twice as long as the one before. Every wait adds up to 100 ms of
random jitter so that clients don't retry in lockstep.

The new setting RETRY_MAX_ATTEMPTS in api/config.ts caps the total
number of attempts (default 4). Setting it to 1 disables retries.

A POST is retried only when it carries an Idempotency-Key header. A
POST without the header may already have taken effect upstream, and
repeating it could duplicate the operation.

Tests cover the backoff timing and the POST rule.
