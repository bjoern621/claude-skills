Retry upstream requests on 502, 503 and 504

One 503 from the upstream failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.

The client retries a request to `https://api.example.com` on a 502, 503 or 504 response.
The first wait lasts 200 ms, and each wait after it lasts twice as long as the one before, plus up to 100 ms of random jitter.
The setting `RETRY_MAX_ATTEMPTS` caps the attempts per request (default: 4).
A value of 1 turns retries off.
The client retries a POST request only when it carries an `Idempotency-Key` header, since the upstream might apply a repeated POST without one twice.

Tests cover the backoff timing and the POST rule.
