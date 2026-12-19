**Use a jobs table in PostgreSQL.** For your situation it's clearly the best fit. Redis and RabbitMQ would add infrastructure without solving any problem you have.

## Why PostgreSQL wins here

- **No new infrastructure.** You already run, back up, and monitor Postgres. Redis or RabbitMQ is another service to deploy, secure, persist, and keep highly available across two VMs. That matters, because a single Redis instance on one VM becomes a new single point of failure.
- **Transactional enqueue.** This is the biggest technical advantage. You can insert the user row and the "send confirmation email" job in the same transaction. If the transaction rolls back, no email goes out. If it commits, the job is guaranteed to exist. With Redis or RabbitMQ you get the classic dual-write problem: the commit succeeds but the enqueue fails, or the job runs before the row is visible.
- **Your volume is tiny for a queue.** Sign-ups, password resets, and a weekly digest are probably a few to a few thousand jobs per day. Postgres handles thousands of jobs per second with `FOR UPDATE SKIP LOCKED`. You're orders of magnitude below where a dedicated broker pays off.
- **Easy to inspect.** `SELECT * FROM jobs WHERE status = 'failed'` beats learning a separate admin tool.

## When the others would make sense

- **Redis + queue library** (Sidekiq, BullMQ, RQ, Celery): if you already ran Redis, needed very high throughput (tens of thousands of jobs/sec), or wanted a library's dashboard. None of these apply.
- **RabbitMQ**: for complex routing, fan-out to several consumers, or messaging between separate services. That's overkill for "send an email later."

## How to do it

Prefer a maintained library over hand-rolling. Which one depends on your stack:

| Stack | Postgres-backed queue |
|---|---|
| Python | Procrastinate, or Celery isn't needed; also `pgqueuer` |
| Ruby/Rails | GoodJob, or Solid Queue (Rails 8 default) |
| Node | pg-boss, Graphile Worker |
| Go | River |
| Elixir | Oban |
| Java/Kotlin | db-scheduler, JobRunr |
| .NET | Hangfire (Postgres storage) |

If you roll your own, the core is small:

```sql
CREATE TABLE jobs (
  id           bigserial PRIMARY KEY,
  kind         text NOT NULL,
  payload      jsonb NOT NULL,
  status       text NOT NULL DEFAULT 'pending',  -- pending/running/done/failed
  attempts     int  NOT NULL DEFAULT 0,
  run_at       timestamptz NOT NULL DEFAULT now(),
  locked_at    timestamptz,
  last_error   text,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON jobs (run_at) WHERE status = 'pending';

-- Worker claims a job (safe with workers on both VMs):
UPDATE jobs SET status = 'running', locked_at = now(), attempts = attempts + 1
WHERE id = (
  SELECT id FROM jobs
  WHERE status = 'pending' AND run_at <= now()
  ORDER BY run_at
  FOR UPDATE SKIP LOCKED
  LIMIT 1
)
RETURNING *;
```

You'd also need retries with backoff (set `run_at = now() + interval`), a sweeper that resets jobs stuck in `running` after a timeout, and periodic cleanup of finished rows. That's exactly what the libraries give you for free.

## Things to watch

- **Make sends idempotent-ish.** Workers can crash after sending but before marking the job done, so an email may occasionally go out twice. For confirmations and resets that's usually fine. For the digest, record "sent digest for week X to user Y" to avoid duplicates.
- **Weekly digest = scheduling plus fan-out.** Use one scheduled job that enqueues one job per user (or per batch), not one giant job. Most of the libraries above support cron-style schedules. Make sure only one scheduler fires, not one per VM. The libraries handle this, or you can use a unique constraint on `(kind, scheduled_for)`.
- **Run workers on both VMs.** `SKIP LOCKED` makes that safe, and you get redundancy for free.
- **Rate limits.** If your email provider throttles you, limit worker concurrency for email jobs.

If you tell me your language and framework (or let me look at the repo), I can recommend a specific library and sketch the integration for your three email types.
