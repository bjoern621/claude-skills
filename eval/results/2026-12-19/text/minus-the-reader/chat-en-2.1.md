**Best: a jobs table in PostgreSQL.** The handler writes the job in the same transaction as the data that caused it, so the job and the data commit or roll back together. A sign-up that fails leaves no confirmation email behind, and a sign-up that commits always has its email queued. Workers on both VMs take jobs from the same table with `SELECT ... FOR UPDATE SKIP LOCKED`, so two workers never pick up the same job. It also adds nothing new to run or back up, since PostgreSQL is already in place.

**What each user sees after the change:**

- **Sign-up confirmation:** The request returns as soon as the user row and the job row commit, in milliseconds. A worker sends the email in the background. If the mail server is down, the job stays in the table and retries with backoff, and the user still gets the email later.
- **Password reset:** The user sits watching their inbox, so this job needs to start quickly. With `LISTEN/NOTIFY`, a worker wakes the moment the job commits, and the email goes out within about a second. Polling alone would add up to one poll interval of waiting.
- **Weekly digest:** A scheduled job runs once a week and creates one job per recipient. Each email then succeeds or retries on its own, so a bad address cannot block the rest. If one VM goes down partway through, the other VM's worker finishes the remaining jobs.

**Why the others lose:**

- **Redis with a queue library loses** because the job lives outside your database transaction. A crash between the commit and the enqueue loses the email, and a rollback after the enqueue sends an email for a user who does not exist. You would also take on a new server to run, and you would need to turn on persistence so a restart doesn't drop queued jobs.
- **RabbitMQ loses** for the same transaction reason, and it is more work to operate than Redis. Its strengths are routing between many services and throughput far beyond what three email types need.

**When to revisit:** A jobs table handles thousands of jobs per second on ordinary hardware. Move to a separate broker only if job traffic starts to slow down your app's own queries. Your email volume won't come close.

**Libraries:** Use a maintained library rather than writing your own table and worker. Each of these runs on PostgreSQL and handles locking, retries and scheduling:

- Ruby: Solid Queue or GoodJob
- Python: Procrastinate
- Node: pg-boss or Graphile Worker
- Go: River
- Elixir: Oban

Tell me which language `web` uses and I can sketch the enqueue call and the worker setup for it.
