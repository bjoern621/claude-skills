**Best: a jobs table in PostgreSQL.** The sign-up handler can write the user row and the "send confirmation" job in one transaction. If the transaction rolls back, no email goes out. If it commits, the job exists, even if a VM crashes a second later. Both VMs run a worker that claims jobs with `SELECT ... FOR UPDATE SKIP LOCKED`, so each email goes out once, and you add no new service to install, back up or monitor. A few thousand emails a week sit far below what one PostgreSQL table handles.

For your language, a library already does this: pg-boss (Node), Procrastinate (Python), Solid Queue or GoodJob (Rails), Oban (Elixir), River (Go). 37signals moved Basecamp and HEY from Redis to Solid Queue on their database for the same reasons.

**Redis with a queue library loses:** the job lives in a second system, so the user row and the job can't commit together. A user can exist with no confirmation email, or get an email for a sign-up that rolled back. You also run and persist one more server.

**RabbitMQ loses:** the same two-system gap, plus routing and exchanges that a single email queue never uses, and the heaviest service of the three to run.

## What each user sees afterwards

- **Sign-up and password reset:** the handler inserts the job and answers at once. A worker on either VM picks the job up and sends it. With LISTEN/NOTIFY (most of the libraries above use it) the pickup takes milliseconds. With plain polling it takes up to the poll interval, so keep that at 1 to 2 seconds. The user waits for the email in their inbox. The page itself doesn't wait.
- **Mail server down:** the job fails and retries with backoff. The user's request already succeeded.
- **Weekly digest:** a scheduled job (the libraries above have cron-style schedules) enqueues one job per recipient. Two fixes keep it out of the way:
  - **Delayed resets:** if 5,000 digest jobs sit ahead of a password reset, the reset waits behind them. Put the digest in its own queue or give it a lower priority, so reset and confirmation jobs always go first.
  - **Duplicate digests:** if a VM dies after the mail server accepted an email but before the job got marked done, the retry sends that email again. For a digest that's harmless. For a reset, a second reset email is also harmless.

## Migration steps

1. Add the library and its migration (it creates the jobs table).
2. Replace each direct send in a handler with "enqueue job", inside the handler's existing transaction.
3. Start a worker process on both VMs next to `web`.
4. Move the digest to the library's scheduler.

Which language and framework does `web` use? I can then name the exact library and show the code for the sign-up handler.
