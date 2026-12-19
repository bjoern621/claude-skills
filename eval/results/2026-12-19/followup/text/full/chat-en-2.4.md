**Best: a jobs table in PostgreSQL.** The request handler writes the email job in the same transaction as the sign-up or the reset token. If that transaction rolls back, no email goes out. If it commits, the job exists. Redis and RabbitMQ can't give you that, because the job lives in a second system that commits separately. You also skip a new service to run, back up and monitor on your two VMs.

**What each user sees:**

- **Sign-up:** The handler inserts the user row and a `send_confirmation` job, commits and responds in milliseconds. A worker on either VM picks the job up within about a second and sends. The user waits for nothing.
- **Password reset:** It works the same way. Resets are the case where users wait at their inbox, so the worker should wake on `LISTEN/NOTIFY` (or poll every second) rather than every 30 seconds.
- **Weekly digest:** A scheduled job runs once a week and inserts one job per user. Both VMs share the work, and one bad address fails only its own job.
- **Mail provider down:** The job fails, its `attempts` count goes up, and it retries later with backoff. Nothing is lost.

**Two VMs, no double sends:** Each worker claims jobs with `SELECT ... FOR UPDATE SKIP LOCKED`. The two VMs skip each other's locked rows. If a worker crashes mid-job, its lock drops and the other VM retries the job. In rare cases this sends one email twice (the crash lands after the send and before the commit). That's normal for every queue on this list.

**Don't write it yourself.** A library does the claiming, retries and scheduling. Pick the one for your stack:

- Node: pg-boss or Graphile Worker
- Python: Procrastinate
- Rails: Solid Queue or GoodJob
- Go: River
- Elixir: Oban

**Other options:**

- **Redis with a queue library loses** because the job and your data commit separately. A sign-up can roll back after its email is queued, and a commit can succeed while the enqueue fails. You'd also run a new service, and Redis loses recent jobs on a crash unless you configure persistence.
- **RabbitMQ loses** for the same transaction reason. It's also the most to operate: a broker on its own VM or a cluster. Its strength is high message volume between many services, and a few thousand emails a week don't need that.

Postgres stays fine until you're queuing thousands of jobs per second. Tell me your app's language and I'll sketch the table and the handler change.
