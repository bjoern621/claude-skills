**Use a jobs table in PostgreSQL.** For your situation it's clearly the best fit.

## Why PostgreSQL

- **No new infrastructure.** You already run, back up, and monitor Postgres. Redis or RabbitMQ means another service to deploy, secure, back up, and keep highly available across your two VMs. A single Redis instance would also become a new single point of failure.
- **Transactional enqueue.** This is the biggest technical advantage. You can insert the user row and the "send confirmation email" job in the **same transaction**. If the sign-up rolls back, the job never exists. With Redis or RabbitMQ you get the dual-write problem: the commit can succeed while the enqueue fails, or the reverse, unless you add an outbox table, which puts you back in Postgres anyway.
- **Your volume is tiny for a queue.** Sign-ups, resets, and a weekly digest are maybe thousands of jobs a day. Postgres handles thousands of jobs per *second* with the right locking pattern.
- **Easy to inspect.** Failed jobs are rows you can `SELECT`, retry with an `UPDATE`, and join against your users table.

## How to do it right

Use `FOR UPDATE SKIP LOCKED` so workers on both VMs can poll at the same time without double-processing:

```sql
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

It's better to use a maintained library than to write your own. They already handle retries with backoff, stuck-job recovery, and LISTEN/NOTIFY wakeups:

- **Python:** Procrastinate, or Django's tasks framework with a DB backend
- **Ruby:** Solid Queue (the Rails default), GoodJob
- **Node:** pg-boss, Graphile Worker
- **Go:** River
- **Elixir:** Oban
- **Java:** JobRunr, db-scheduler

## Things to watch

- **Idempotency.** Delivery is at-least-once. If a worker crashes after sending but before marking the job done, the email goes out twice. Store a provider message ID or a "sent" flag, or use your email provider's idempotency key.
- **Weekly digest.** Don't make it one giant job. Use one scheduled job that enqueues one job per user (or per batch). Most libraries above have cron-style scheduling built in, which also replaces a system cron on one of the VMs.
- **Table hygiene.** Delete or archive completed jobs regularly so the table and its indexes stay small.

## When the other options would make sense

- **Redis + a queue library:** if you already ran Redis, or needed very high throughput with sub-millisecond latency.
- **RabbitMQ:** if you needed complex routing, fan-out to multiple consuming services, or cross-language messaging between many systems.

Neither applies to "send some emails without blocking the request." If you tell me what language or framework `web` uses, I can suggest a specific library and sketch the integration.
