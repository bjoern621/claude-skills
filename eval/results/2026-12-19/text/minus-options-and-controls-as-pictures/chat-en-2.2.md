**Best: a jobs table in PostgreSQL.** The handler inserts the job in the same transaction as the data it belongs to. A sign-up that rolls back leaves no confirmation email behind, and a sign-up that commits always has its email queued. You also add no new service to run, monitor or back up on your two VMs.

## How it runs on your two VMs

1. The sign-up handler inserts the user row and a `send_email` row in one transaction, then returns. The user waits a few milliseconds.
2. A worker process runs on each VM. Each claims jobs with `SELECT ... FOR UPDATE SKIP LOCKED`, so the two workers never take the same row.
3. The worker sends the email, then marks the row done or deletes it.
4. If a worker dies mid-send, its lock drops and the other VM's worker picks the job up. Neither VM has to be online for the other to keep sending.

You don't need to write this yourself. Most stacks have a library for it: pg-boss (Node), Procrastinate (Python), River (Go), Oban (Elixir), Solid Queue or GoodJob (Rails). Rails 8 made Solid Queue, a jobs table in the app's own database, its default queue for apps at your scale.

## Use cases to check

- **Password reset:** the user is waiting at their inbox. A worker that polls every 5 seconds adds up to 5 seconds of delay. Fix: use a library that wakes workers through `LISTEN/NOTIFY`, which cuts the delay to well under a second.
- **Weekly digest:** use the library's cron-style schedule to enqueue one job that fans out into one job per user. This gives each user's email its own retry. A unique key on the schedule stops both VMs from enqueuing the same digest.
- **Worker crash after the SMTP send but before the row is marked done:** the job runs again and that user gets the email twice. Every queue in your list has this behaviour. Give each job an idempotency key if your email provider accepts one.

## The others

- **Redis with a queue library loses:** it adds a service to run and persist. The enqueue also sits outside your PostgreSQL transaction, so a crash between the commit and the push loses the email, and a rollback after the push sends an email for a user who doesn't exist.
- **RabbitMQ loses** on the same transaction gap, and it takes more to operate than Redis. It pays off for routing messages between many services, and you have one app.

A jobs table is enough until you reach thousands of jobs per second. Sign-ups, resets and a weekly digest stay far below that.
