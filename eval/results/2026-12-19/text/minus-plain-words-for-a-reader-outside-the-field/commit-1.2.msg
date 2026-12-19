Retry upstream requests on 502, 503 and 504

A single 503 from the upstream at `https://api.example.com` failed the user's checkout at once.
The upstream answers 503 for about a second while it deploys.

The API client retries a request to the upstream on a 502, 503 or 504 response.
The first retry waits 200 ms.
Each later retry waits twice as long as the one before.
Each wait adds a random jitter of up to 100 ms.

The setting `RETRY_MAX_ATTEMPTS` in `api/config.ts` sets the number of attempts (default 4).
A value of 1 turns retries off.

The client retries a POST request only when it carries an `Idempotency-Key` header.
Retrying a POST without that header would repeat its side effect.

Tests in `api/client.test.ts` cover the backoff timing and the POST rule.
