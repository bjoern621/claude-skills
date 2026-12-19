**Best: a jobs table in PostgreSQL.**

- **Same transaction as your data.** The handler inserts the job in the transaction that creates the user or the reset token. If that transaction rolls back, the email job rolls back with it. If it commits, the job exists. With Redis or RabbitMQ, you write to two systems, and a crash between the two writes leaves a user with no confirmation email, or an email for a user who was never saved.
- **Both VMs can run workers safely.** Each worker claims a job with `SELECT ... FOR UPDATE SKIP LOCKED`. Two workers never take the same row, and a worker that dies releases its lock.
- **Enough capacity.** A few thousand emails a day, plus one digest batch a week, is a small load for PostgreSQL.
- **No new service to run.** You don't add a server, a backup or a failover plan for a queue. Rails 8 made the same choice: its default queue, Solid Queue, stores jobs in the app's database.

**Redis loses** because a second system holds jobs outside your transaction. Unless you turn on AOF persistence and run it on both VMs, a Redis restart can also lose queued password resets.

**RabbitMQ loses** for the same transaction reason. You would also have to run a broker cluster across two VMs, which is more work than your load justifies.

**The flow:**

1. The handler, inside its transaction, runs `INSERT INTO jobs (kind, payload, run_at) VALUES ('password_reset', '{"user_id": 42}', now())` and returns right away.
2. On each VM, a worker process claims the next job with `SELECT ... WHERE run_at <= now() ORDER BY run_at FOR UPDATE SKIP LOCKED LIMIT 1`, sends the email, and deletes the row or marks it done.
3. If sending fails, the worker increments `attempts` and pushes `run_at` later (1 min, 5 min, 30 min). After about 5 attempts, it moves the job to a failed state you can inspect.

**Your three emails:**

- **Password reset:** the user is waiting for it. Have the worker run `LISTEN` on a channel and the insert send `NOTIFY` on it, so the job starts within milliseconds. Polling every second also works.
- **Sign-up confirmation:** same path as the reset.
- **Weekly digest:** a scheduled job inserts one job per user, so a slow mail provider only delays the digest. Most libraries support scheduled jobs directly. Otherwise, use cron on one VM.

**Use a library instead of writing the loop yourself.** Pick the one for your stack: pg-boss (Node), Procrastinate (Python), River (Go), Solid Queue or GoodJob (Rails), Oban (Elixir). Each one already handles retries, scheduling and `SKIP LOCKED`. Which language is `web` written in?
