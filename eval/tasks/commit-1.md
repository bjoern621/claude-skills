kind: commit

Write the commit message (subject line and body) for this change.

Summary of the diff:
- `api/client.ts`: requests to the upstream service at `https://api.example.com` get retried when the response status is 502, 503 or 504. Each retry waits twice as long as the one before, starting at 200 ms, with random jitter of up to 100 ms.
- `api/config.ts`: new setting `RETRY_MAX_ATTEMPTS` (default 4). A value of 1 turns retries off.
- A POST request is retried only when it carries an `Idempotency-Key` header.
- Before this change, one 503 from the upstream failed the user's checkout at once. The upstream returns 503 for about a second while it deploys.
- `api/client.test.ts`: tests for the backoff timing and for the POST rule.

Reply with the commit message alone.
