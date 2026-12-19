# Best: a jobs table in PostgreSQL

**Why it wins:**

- **Enqueue in the same transaction as the data.** The sign-up handler inserts the user row and the "send confirmation" job together. If the transaction rolls back, no email goes out. If it commits, the job exists. With Redis or RabbitMQ, the handler writes to two systems, and a crash between the two writes either loses the email or sends one for a user who doesn't exist.
- **Both VMs can run workers safely.** Each worker claims jobs with `SELECT ... FOR UPDATE SKIP LOCKED`, so two workers never take the same job and you need no extra coordination.
- **Your volume fits easily.** Sign-ups, resets and a weekly digest add up to a few jobs per second at peak. Postgres handles thousands per second.
- **No new service.** You add no new server to run, monitor, back up or fail over across two VMs. Rails 8 made Solid Queue, a database-backed queue, its default for the same reasons.

**Why the others lose:**

- **Redis + queue library:** You add a second datastore, and the enqueue can't share a transaction with Postgres. Redis also needs persistence (AOF) turned on, or a restart drops queued jobs.
- **RabbitMQ:** It has the same two-system problem, plus a broker to run and cluster. Its routing and fan-out features help when many services talk to each other, and your one app doesn't need them.

## Your three email types

| Use case | What it needs | How the jobs table handles it |
|---|---|---|
| Sign-up confirmation | Sent once, only for committed users | Transactional enqueue covers this |
| Password reset | Arrives within seconds | Workers poll every 1 to 5 s, or wake on `LISTEN/NOTIFY` for near-instant pickup |
| Weekly digest | Scheduled, many recipients | A cron-style scheduled job enqueues one job per user (or per batch of ~100). A failed send then retries one user instead of the whole digest |

**Two fixes to include from the start:**

- **Retries with backoff.** SMTP providers time out and rate-limit, so give jobs `attempts` and `run_at` columns and cap the retries.
- **Duplicate sends.** A worker that crashes after the SMTP call but before marking the job done sends the email twice when the job retries. Pass the job ID as an idempotency key if your email provider supports one. Otherwise, accept the rare duplicate.

## Libraries

Use a library instead of writing the polling, locking and retry code yourself:

- **Ruby:** Solid Queue or GoodJob
- **Python:** Procrastinate
- **Node:** Graphile Worker or pg-boss
- **Go:** River
- **Elixir:** Oban

If you tell me what `web` is written in, I can sketch the migration and the changed sign-up handler.

**When to revisit:** if the digest grows to millions of recipients and the job table's write load starts to show in your database metrics, move only the digest to a dedicated queue at that point.
