**Best: a jobs table in PostgreSQL.** The job row commits in the same transaction as the data that triggers it. If the sign-up rolls back, no confirmation email goes out. If it commits, the email job is guaranteed to exist. Workers on both VMs take jobs with `SELECT ... FOR UPDATE SKIP LOCKED`, so each job runs once and a crashed worker's job becomes available again. It also adds no new service to run, back up or monitor.

Use a library instead of hand-rolling the table. Pick one for your language:

- Ruby: Solid Queue or GoodJob
- Python: Procrastinate
- Node: graphile-worker or pg-boss
- Go: River
- Elixir: Oban

37signals runs HEY's mail jobs on Solid Queue, a database-backed queue, so this setup works at email-product scale.

**Redis with a queue library loses** because the job lives outside your database transaction. The app can commit the user and then fail to enqueue, which loses the email. Or it can enqueue and then roll back, which sends a confirmation for an account that doesn't exist. It also adds a Redis server that you have to make durable.

**RabbitMQ loses** for the same transaction gap. It also brings the most operational weight of the three: a broker, its clustering, and its own monitoring. That weight pays off at volumes and routing needs well beyond three email types.

**Your three use cases:**

- **Sign-up confirmation**: enqueued inside the sign-up transaction, so the request returns as soon as the commit finishes.
- **Password reset**: the user waits at their inbox, so pickup delay matters. Polling every few seconds adds that delay to every reset. Fix: use a library that wakes workers with `LISTEN/NOTIFY` (graphile-worker, Oban, River and Procrastinate do), which brings pickup under a second.
- **Weekly digest**: one big job that sends every digest blocks the queue and restarts from zero if it fails halfway. Fix: a scheduled job (cron support is built into most of the libraries above) that enqueues one job per user. Retries then apply per email, and password resets still go out during the run. If your library supports priorities or named queues, put resets on a higher priority than digests.

One number decides whether this holds: how many users get the digest? Up to a few hundred thousand weekly jobs fits comfortably in PostgreSQL. If you're well into the millions, tell me the count and I'll check whether a separate queue becomes worth it.
