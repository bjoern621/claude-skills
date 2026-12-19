Retry upstream requests on 502, 503 and 504

The upstream returns 503 for about a second while it deploys.
One such response failed the user's checkout at once.
The client retries a request on a 502, 503 or 504 response, with a doubling wait plus random jitter.
A POST request without an `Idempotency-Key` header fails without a retry.
`RETRY_MAX_ATTEMPTS` in `api/config.ts` caps the attempts (1 turns retries off).
