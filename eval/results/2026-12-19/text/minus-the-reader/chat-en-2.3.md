**Best: a jobs table in PostgreSQL.** The job is written in the same transaction as the data it belongs to, so a sign-up that rolls back never sends an email, and a committed sign-up always has its email queued. Your email load (a few messages per request plus one weekly batch) is far below what PostgreSQL handles as a queue. Your app already runs it, so you add no new service to deploy, monitor or back up.

**Redis loses:** the job and the user row land in two systems, so a crash between the two writes either loses the email or sends one for a sign-up that never committed. Redis also needs its own persistence settings to keep jobs across a restart.

**RabbitMQ loses:** the same two-system gap, plus a broker to run on your VMs. Delayed jobs and retries with backoff need a plugin or extra queues.

### How each email flows with the jobs table

- **Sign-up confirmation:** the request inserts the user and the job in one transaction and responds at once. A worker picks the job up within a second and sends it. The user waits only for the insert.
- **Password reset:** same path. On an SMTP failure the job stays in the table and retries with backoff, so a short outage at your mail provider delays the email instead of dropping it.
- **Weekly digest:** a scheduled job runs once a week and enqueues one job per recipient. The recipient jobs spread across workers and retry one by one.

### Two VMs

Run a worker on each VM. Workers claim jobs with `SELECT … FOR UPDATE SKIP LOCKED`, so two workers never take the same job. If one VM is down, the other keeps sending. If both are down, jobs wait in the table and go out when a worker starts again.

Two things to set up for this:

- **Weekly digest runs once:** give the scheduled job a unique key per week (for example `digest-2026-W51`), or use the library's cron feature, which does this for you. Otherwise each VM's scheduler enqueues its own digest.
- **Pickup delay:** a polling worker adds up to its poll interval. Libraries that use `LISTEN/NOTIFY` pick up new jobs almost instantly, so a confirmation email does not lag.

### Precedent

Rails 8 made a database-backed queue (Solid Queue) its default for this kind of work, and Elixir's Oban runs on PostgreSQL in the same way. A separate broker pays off at tens of thousands of jobs per second, or when other services outside your app consume the queue.

### Library by language

| Language | Library |
|---|---|
| Node.js | pg-boss, graphile-worker |
| Python | Procrastinate |
| Ruby | GoodJob, Solid Queue |
| Go | River |
| Elixir | Oban |

Which language is `web` written in? I can sketch the enqueue call and the worker setup for it.
