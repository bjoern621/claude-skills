# Use a jobs table in PostgreSQL

**Pick: a jobs table in PostgreSQL.**

- **The email job commits with the data it belongs to.** The handler inserts the user row and the "send confirmation" job in one transaction. If the sign-up rolls back, the job goes with it. If it commits, the job exists. Nothing can be half-done between two systems.
- **Both VMs can run workers safely.** Each worker claims a job with `SELECT ... FOR UPDATE SKIP LOCKED`. Two workers never take the same row, and neither blocks the other.
- **Your volume is small for Postgres.** Sign-ups, resets and one digest a week come to a few thousand rows a day at most.
- **You add no new service.** Backups, monitoring and failover for the queue are the ones you already have for the database.

**What the user sees:** the sign-up request inserts two rows and returns in milliseconds. A worker on either VM picks up the job and sends the email a second or so later. The user waits for nothing.

You don't need to write the table logic yourself. Most stacks have a library for it:

| Stack | Library |
|---|---|
| Node | pg-boss, Graphile Worker |
| Python | Procrastinate |
| Ruby/Rails | GoodJob, Solid Queue |
| Go | River |
| Elixir | Oban |
| Java | db-scheduler, JobRunr |

## Use cases to check

- **Password reset speed.** A worker that polls every 5 s adds up to 5 s before the email goes out. Use a library that wakes on `LISTEN/NOTIFY` (pg-boss, Graphile Worker, River, Oban and Procrastinate all do), or poll every second.
- **Worker crash mid-send.** The lock drops and another worker retries the job. The SMTP server may already have accepted the email, so the user can get it twice. Most email APIs (Postmark, SES, SendGrid) take an idempotency key or message ID. Pass the job ID as that key.
- **Weekly digest.** Use the library's cron feature to enqueue one job that fans out into one job per recipient. One slow or failing address then retries alone, and both VMs share the batch.
- **Table growth.** Have the library delete finished jobs after a few days, or the table and its index grow forever.

## Why the others lose

- **Redis with a queue library loses** on the transaction gap. The job goes to Redis and the user row goes to Postgres. If the handler enqueues and the transaction then rolls back, an email goes out for a sign-up that doesn't exist. If it commits and the process dies before the enqueue, the email is lost. Redis would also be a new service on both VMs, with its own persistence settings to get right.
- **RabbitMQ loses** on the same transaction gap. It also brings a broker to run, upgrade and monitor, and it's built for routing and throughput far beyond a few thousand emails a day.

If your email volume grows to many jobs per second or you need queues shared across many services, Redis or RabbitMQ becomes worth its cost. At your size, Postgres wins.

Which language is `web` written in? I can then point you to the matching library's setup for these three email types.
