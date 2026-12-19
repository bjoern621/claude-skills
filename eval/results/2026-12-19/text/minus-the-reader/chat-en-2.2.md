**Best: a jobs table in PostgreSQL.** The job row commits in the same transaction as the data that caused it, so the email goes out exactly when the sign-up or reset commits and never for a rolled-back one. It adds no new server to run, back up or monitor on your two VMs.

## What the user sees

1. A user clicks "Sign up". The handler inserts the user row and a `send_confirmation` job row in one transaction and responds at once. The 3 seconds disappear from the request.
2. A worker on either VM claims the job with `SELECT ... FOR UPDATE SKIP LOCKED`. The two VMs never claim the same row, so nobody gets the email twice.
3. The worker sends the email, usually within a second when the queue wakes workers through `LISTEN/NOTIFY`. The user sees the confirmation in their inbox about as fast as today.
4. If the mail provider is down, the job stays in the table and retries with backoff. Today that failure would surface as an error page on sign-up.

## Your three kinds of email

- **Sign-up confirmation:** flows as above.
- **Password reset:** the user waits at their inbox, so workers must pick up immediately. Choose a library that uses `LISTEN/NOTIFY` over one that only polls every few seconds.
- **Weekly digest:** a scheduled job enqueues one `send_digest` job per user. Since both VMs run the scheduler, give the scheduled job a unique key per week (such as `digest-2026-W51`) so only one VM enqueues it. Most libraries below support unique or cron jobs directly.

Email volume sits far below the point where a Postgres queue strains. Postgres queues handle thousands of jobs per second. Rails 8 ships its database-backed Solid Queue as the default for this same case.

## Library by stack

- Ruby: Solid Queue or GoodJob
- Python: Procrastinate
- Node: graphile-worker or pg-boss
- Go: River
- Elixir: Oban

Tell me your stack and I'll sketch the enqueue and worker code.

## Why the others lose

- **Redis with a queue library:** the job and the user row live in two stores. A crash between the commit and the enqueue loses the email, or sends one for a user who never got saved. It also adds a server with its own persistence settings to run.
- **RabbitMQ:** it has the same two-store problem plus the most operational weight of the three. Its routing and throughput pay off for high-volume messaging between many services, which three email types do not need.
