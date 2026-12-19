# Best: a jobs table in PostgreSQL

**Why it wins:**

- **The job commits with your data.** The handler inserts the user row and the "send confirmation" job in one transaction. If sign-up rolls back, no email goes out. If it commits, the job is guaranteed to exist. Redis and RabbitMQ can't give you that: you enqueue either before the commit (and may email a user who was never created) or after it (and lose the email if the process dies in between).
- **Both VMs share the work safely.** Workers on each VM run `SELECT … FOR UPDATE SKIP LOCKED` to claim jobs. Each job goes to exactly one worker, and if one VM goes down, the other keeps sending.
- **Your volume is small.** Sign-ups, resets and a weekly digest come to a few emails a second at peak. PostgreSQL handles thousands of jobs a second.
- **No new service.** You already run, back up and monitor PostgreSQL.

**What your users see:**

- **Sign-up or reset:** the request returns right after the commit, in milliseconds instead of 3 s. A worker on either VM picks up the job within about a second and sends the email.
  - For password resets, the user is waiting on the email, so poll every second or use `LISTEN/NOTIFY` to wake workers instantly.
- **Weekly digest:** a scheduled job inserts one job per recipient. Workers on both VMs work through the queue in parallel. If your email provider rate-limits, cap the number of concurrent workers.
- **Provider down or a worker crashes:** the job stays in the table and retries with backoff. A crash between "sent" and "marked done" can send one email twice. That's harmless for these three email types.

**Don't write it yourself.** Use the library for your stack: Oban (Elixir), GoodJob or Solid Queue (Rails), pg-boss or Graphile Worker (Node), River (Go), Procrastinate (Python). Tell me what `web` is written in and I'll sketch the handler and worker.

# The others

- **Redis + queue library loses:** it's a new service to run on your VMs, and the job can't commit in the same transaction as your data. Its speed advantage only matters well above your volume.
- **RabbitMQ loses:** it has the same transaction gap, it's heavier to operate, and its routing and fan-out features solve problems you don't have.
