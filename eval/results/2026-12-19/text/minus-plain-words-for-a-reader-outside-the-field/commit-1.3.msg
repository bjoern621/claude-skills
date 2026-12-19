Retry upstream 502, 503 and 504 responses with backoff

One 503 from the upstream service at `https://api.example.com` failed the user's checkout at once.
The upstream returns 503 for about a second while it deploys.
The API client retries a request that receives 502, 503 or 504.
Each wait lasts twice as long as the one before, starting at 200 ms, with random jitter of up to 100 ms.
The client retries a POST request only when it carries an `Idempotency-Key` header, since the upstream could apply a repeated POST twice.
The setting `RETRY_MAX_ATTEMPTS` caps the attempts per request (default 4).
To turn retries off, set it to 1.
Tests cover the backoff timing and the POST rule.
