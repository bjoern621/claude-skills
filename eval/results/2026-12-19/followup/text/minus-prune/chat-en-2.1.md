**Best: a jobs table in PostgreSQL.**

- **Enqueue inside the same transaction.** The sign-up handler inserts the user row and the "send confirmation" job together. If the transaction rolls back, no email goes out. If it commits, the job exists. With Redis or RabbitMQ, the commit and the enqueue are two separate writes, so a crash between them loses the email or sends one for a user who doesn't exist.
- **Workers on both VMs share the queue safely.** Each worker claims jobs with `SELECT ... FOR UPDATE SKIP LOCKED`, so two workers never grab the same job.
- **Nothing new to run.** Your existing Postgres backups, monitoring and failover already cover the queue.

At your load this is plenty. A few emails per request and a weekly digest are far below the thousands of jobs per second where a table starts to strain.

Rails 8 made this approach its default: Solid Queue is a jobs table in the app's database.

**The other two options**

- **Redis with a queue library loses** on the separate write. You'd also have a second datastore to run and back up, and Redis can drop recent jobs on a restart unless you configure persistence.
- **RabbitMQ loses** on the most operational work: a broker cluster to run, plus the same separate write. Its routing features solve problems you don't have.

**How each email case works**

- **Sign-up confirmation:** enqueued in the sign-up transaction, so the request returns as soon as the row is written.
- **Password reset:** the user is waiting for it. Have workers wake on `LISTEN/NOTIFY`, or poll every second, so it arrives within a second or two.
- **Weekly digest:** a scheduled job runs once a week and enqueues one job per user. A failure for one user then retries only that user and doesn't block the rest.
- **Retries:** if a worker crashes after the mail server accepts a message but before marking the job done, the job runs again and the email is sent twice. Store a "sent at" timestamp, or pass an idempotency key to the mail provider if it supports one.

**Libraries by language**

Don't write the table and locking yourself. Use a library that does it:

- Node: graphile-worker
- Python: Procrastinate
- Ruby: Solid Queue or GoodJob
- Go: River
- Elixir: Oban

Tell me the language of `web` and I'll sketch the schema and the change to the sign-up handler.
