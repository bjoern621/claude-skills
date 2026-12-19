**Use a jobs table in PostgreSQL.** For your situation it's the clear choice. Redis or RabbitMQ would only add infrastructure you don't need yet.

## Why Postgres fits here

- **No new infrastructure.** You already run, back up, and monitor Postgres. Redis or RabbitMQ would be one more service to deploy, secure, persist, and keep alive on two VMs.
- **Your volume is tiny for a queue.** Sign-ups, resets, and a weekly digest might be hundreds or thousands of jobs a day. Postgres handles thousands of jobs per second with `FOR UPDATE SKIP LOCKED`.
- **Transactional enqueue.** This is the biggest win. You can insert the user row and the "send confirmation" job in the same transaction. If the transaction rolls back, no email goes out. If it commits, the job is guaranteed to exist. With Redis or RabbitMQ, you can commit the user and then crash before publishing, or publish and then roll back.
- **Two VMs work out of the box.** Run a worker on each VM. `SKIP LOCKED` ensures each job is claimed by exactly one worker, with no extra coordination.

## Use a library rather than writing your own

Pick the one that matches your stack:

| Stack | Library |
|---|---|
| Node.js | pg-boss, Graphile Worker |
| Python | Procrastinate, or Celery/Dramatiq with a Postgres broker |
| Ruby/Rails | GoodJob, Solid Queue |
| Elixir | Oban |
| Go | River |
| Java | db-scheduler, JobRunr |

These already handle retries with backoff, stuck-job recovery, scheduling, and cleanup. If you do write your own, the core is a table plus this claim query:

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

## Pitfalls to design for, whichever option you pick

1. **Jobs can run more than once.** A worker can send the email and then crash before marking the job done, so the job runs again. Make handlers idempotent where it matters. Some email providers accept an idempotency key.
2. **Stuck jobs.** A job left in `running` after its worker died needs a timeout so another worker can pick it up again. Libraries handle this for you.
3. **Weekly digest on two VMs.** Don't run a plain cron on both machines, or users get two digests. Either use the library's built-in cron/scheduling, which is deduplicated, or enqueue with a unique key like `digest:2026-W51`. It's also better to fan the digest out into one job per user rather than one giant job, so one failure doesn't block everyone.
4. **Table growth.** Delete or archive finished jobs periodically so the table and its indexes stay small.
5. **Don't hold the transaction open while sending.** Claim the job, commit, send the email, then mark it done. Otherwise you hold row locks during slow SMTP calls.

## When Redis or RabbitMQ would make sense

- Sustained throughput in the tens of thousands of jobs per second.
- Many independent services consuming messages, or complex routing and fan-out (RabbitMQ).
- You already operate Redis for caching and your framework's standard queue is Redis-based, e.g. Sidekiq or BullMQ.

None of these seem to apply to you. If you outgrow Postgres later, migrating a few email job types is a small job.

If you tell me your language and framework, or want me to look at the code in this repo, I can suggest the specific library and sketch the change in your request handlers.
