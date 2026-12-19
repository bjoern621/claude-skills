**Best: a jobs table in PostgreSQL.** The handler inserts the email job in the same transaction as the sign-up or reset token. If that transaction rolls back, the job disappears with it. Nobody gets a confirmation for an account that was never saved.

Both VMs can run a worker. Each worker claims jobs with `SELECT ... FOR UPDATE SKIP LOCKED`, so two workers never pick up the same row and the same email never goes out twice. A few thousand emails a day, plus a weekly burst, is a light load for Postgres. As a bonus, you add no new service to run, monitor or back up.

**Redis + queue library loses:** enqueueing happens outside your database transaction. A crash between the `COMMIT` and the push either loses the email or sends one for a rolled-back row. You'd also need Redis persistence and a failover setup to keep jobs safe across a restart.

**RabbitMQ loses:** the same transaction gap, plus a broker cluster to operate. Its strengths are routing and very high throughput, which email sending doesn't need.

**How it plays out for your three emails**

- **Sign-up confirmation:** `INSERT INTO users ...` and `INSERT INTO jobs (kind, payload) VALUES ('confirm_email', ...)` run in one transaction. The request returns in milliseconds.
- **Password reset:** the user waits for this one. Polling every few seconds adds that delay. Have the handler send `NOTIFY jobs` and the worker `LISTEN jobs` so it wakes up right away. Most libraries below do this for you.
- **SMTP provider down:** the job stays in the table with `attempts` and `run_at` pushed back. It retries later instead of failing the request.
- **Weekly digest:** a scheduled job runs once a week and inserts one job per user. Each user's email then retries on its own, and both VMs share the load. Use the library's cron feature so only one VM schedules it. A crontab on both VMs would send every digest twice.

**Ready-made libraries** (pick by your stack): Oban (Elixir), Solid Queue or GoodJob (Rails), River (Go), Graphile Worker (Node), Procrastinate (Python). They give you the table, `SKIP LOCKED`, `LISTEN/NOTIFY`, retries and cron. Which language is `web` written in? I can then name the one to use.

**When to revisit:** you'd outgrow this at sustained thousands of jobs per second. At that point, the churn of inserting and deleting rows starts to weigh on Postgres.
