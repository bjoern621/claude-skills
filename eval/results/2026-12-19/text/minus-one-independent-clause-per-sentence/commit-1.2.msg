Retry upstream requests on 502, 503 and 504

A single 503 from the upstream service at `https://api.example.com` failed the user's checkout at once.
The upstream answers 503 for about a second while it deploys.

The API client retries a request that gets a 502, 503 or 504 response.
The first retry waits 200 ms, each later one twice as long as the one before, plus random jitter of up to 100 ms.
`RETRY_MAX_ATTEMPTS` sets the number of attempts (default 4).
A value of 1 turns retries off.

The client retries a POST request only when it carries an `Idempotency-Key` header, to avoid running a payment or an order twice.
A POST without the header fails on the first such response.

Tests cover the backoff timing and the POST rule.
