**Best: a jobs table in PostgreSQL.** The handler writes the job row in the same transaction as the data it belongs to. If the sign-up rolls back, no confirmation email goes out. If it commits, the job exists. Your load (sign-ups, resets, one weekly digest) sits far below what a Postgres queue handles. It also adds nothing to run: no new service to install, monitor or back up on your two VMs.

**Redis loses:** the job goes to a second system, outside your transaction. A sign-up that rolls back can still send its email, and a crash between the commit and the enqueue loses the email. You also get one more service to keep alive on both VMs.

**RabbitMQ loses:** the same transaction gap as Redis, plus more to operate. Its routing and throughput pay off at tens of thousands of messages per second, far beyond a few emails per minute.

### How it runs in your app

- **Sign-up:** the handler inserts the user and a `send_confirmation` job in one transaction and responds at once. A worker picks the job up within about a second and sends the email. The user waits only for the commit, so the 3 seconds drop to milliseconds.
- **Password reset:** here the user sits waiting for the email, so pickup speed matters. Have the workers react to Postgres `LISTEN/NOTIFY` (most libraries do this) or poll every second at most.
- **Weekly digest:** a scheduled job inserts one job per user. The workers on both VMs share the batch.
- **Two VMs:** each runs a worker. They claim jobs with `SELECT ... FOR UPDATE SKIP LOCKED`, so two workers never take the same row.
- **SMTP or provider outage:** the job fails, retries with backoff and sends once the provider is back. Nothing is lost.
- **One edge case:** if a worker crashes after the send and before it marks the job done, the job runs again and the user gets that email twice. For these three emails that is acceptable. A unique key per email at your provider prevents it, if your provider supports one.

### Library

Use a library rather than writing the claim and retry logic yourself. Which one depends on your stack:

- Python: Procrastinate
- Ruby: GoodJob or Solid Queue
- Node: pg-boss
- Go: River
- Elixir: Oban

Which language is `web` written in? I can sketch the migration and the changed handler for it.
