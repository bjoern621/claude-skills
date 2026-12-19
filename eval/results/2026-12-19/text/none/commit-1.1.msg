Retry upstream requests on 502/503/504 with exponential backoff

A single 503 from the upstream service failed the user's checkout
immediately. The upstream returns 503 for about a second while it
deploys, so every deploy broke checkouts in flight.

Requests to https://api.example.com are now retried when the response
status is 502, 503 or 504. The first retry waits 200 ms and each
following retry waits twice as long as the one before, plus random
jitter of up to 100 ms.

The new setting RETRY_MAX_ATTEMPTS in api/config.ts caps the total
number of attempts (default 4). Setting it to 1 turns retries off.

A POST request is retried only when it carries an Idempotency-Key
header. Without the key, a retry could repeat a side effect such as a
charge.

Tests in api/client.test.ts cover the backoff timing and the POST rule.
