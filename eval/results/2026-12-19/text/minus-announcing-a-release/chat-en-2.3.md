# Use a jobs table in PostgreSQL

Your signup handler can write the user row and the email job in one transaction.
- If the signup rolls back, the job goes with it, so no confirmation goes out for an account that doesn't exist.
- If the signup commits, the job exists, so no email is lost because the queue was down at that moment.

Workers on both VMs can read the same table without sending an email twice. Each worker claims a row with `SELECT ... FOR UPDATE SKIP LOCKED`, and the other worker skips that locked row and takes the next one.

You also add no new service. Backups, monitoring and failover already cover PostgreSQL, so they cover the queue too.

**Redis loses:** it's a second service to install, run and back up. The enqueue also happens outside your database transaction. A signup that rolls back after the push still sends its email. A Redis outage between commit and push loses the job.

**RabbitMQ loses:** same problems as Redis, plus more to run (exchanges, queues, users, its own clustering across your two VMs). It pays off at many thousands of messages per second or many consumer services. A few email types don't need it.

## How a signup flows

1. The browser posts the signup form.
2. The handler inserts the user and a row in `jobs` (`kind = 'confirm_email'`, `payload = {user_id}`) in one transaction and responds right away. The 3 seconds disappear from the request.
3. A worker process on VM 1 or VM 2 claims the row, sends through your mail provider and marks the row done.
4. If the send fails, the worker sets `run_at` a few minutes ahead and increments `attempts`. After, say, 5 attempts the row is marked failed so you can look at it.

The weekly digest becomes a scheduled job. One row gets inserted per week, or a cron entry inserts it. Its worker then enqueues one send job per user, so a slow digest never holds up a password reset.

## Cases to handle

- **Password reset speed:** the user is waiting at their inbox. A worker that polls every 5 seconds adds up to 5 seconds. Poll every second, or have the handler run `NOTIFY jobs` after insert and the worker `LISTEN jobs`, which makes pickup near-instant.
- **Worker crash mid-send:** the lock drops when the connection dies and another worker retries the row. Rarely, a user gets the same email twice. That's harmless for these three types. If you want to avoid it, pass the job id as an idempotency key to your mail provider, if it supports one.
- **Table growth:** delete or archive done rows older than a week.

## A minimal table

```sql
CREATE TABLE jobs (
  id         bigserial PRIMARY KEY,
  kind       text        NOT NULL,
  payload    jsonb       NOT NULL,
  run_at     timestamptz NOT NULL DEFAULT now(),
  attempts   int         NOT NULL DEFAULT 0,
  status     text        NOT NULL DEFAULT 'pending',
  last_error text
);
CREATE INDEX ON jobs (run_at) WHERE status = 'pending';
```

A worker claims a job with:

```sql
UPDATE jobs SET status = 'running', attempts = attempts + 1
WHERE id = (
  SELECT id FROM jobs
  WHERE status = 'pending' AND run_at <= now()
  ORDER BY run_at
  FOR UPDATE SKIP LOCKED
  LIMIT 1
)
RETURNING *;
```

You don't have to write this yourself. Most stacks have a library that does it on PostgreSQL with retries and scheduling built in:
- Node: pg-boss or Graphile Worker
- Python: Procrastinate
- Ruby: GoodJob or Solid Queue
- Go: River
- Elixir: Oban

Which language is `web` written in? I can then show the enqueue call in your signup handler.
