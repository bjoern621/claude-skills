Retry upstream 502, 503 and 504 responses with backoff

One 503 from the upstream at https://api.example.com failed the
user's checkout at once. The upstream returns 503 for about a second
during each deploy.

The client retries 502, 503 and 504 responses with exponential
backoff from 200 ms, plus up to 100 ms of random jitter. It retries a
POST only when it carries an `Idempotency-Key` header, since without
the key the upstream would run the request twice.
`RETRY_MAX_ATTEMPTS` caps the attempts (default 4). A value of 1
turns retries off.
