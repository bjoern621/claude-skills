**Best: a jobs table in PostgreSQL.** The request writes the job row in the same transaction as the sign-up or reset token. If the transaction rolls back, no email goes out. If it commits, the job is there. Nothing new needs to run, be backed up or be secured on your two VMs, and your current Postgres backups already cover the queue.

**How a sign-up runs with it:**

1. The user submits the form. The handler inserts the user and a `send_confirmation` job in one transaction and returns. The user waits only for that insert, a few milliseconds instead of 3 seconds.
2. A worker process on each VM claims jobs with `SELECT ... FOR UPDATE SKIP LOCKED`. The two workers never claim the same row, so nobody gets the email twice from a race.
3. The worker sends the email and marks the job done. The email lands a second or two after the click.

**Your three cases:**

- **Password reset:** the user sits waiting for this email, so pickup has to be fast. Have the handler run `NOTIFY` after insert and the workers `LISTEN`, so they wake at once and don't wait for the next poll.
- **Weekly digest:** a scheduled job inserts one row per recipient. Both workers drain them in parallel. Cap the send rate to your email provider's limit so a big batch doesn't get throttled while password resets queue behind it. A `priority` column lets resets jump ahead.
- **Provider outage:** keep `attempts` and `run_at` columns and retry with backoff. If a worker crashes after sending but before marking the job done, that one email goes out twice. Every queue has this case, and it's harmless for these three emails.

You don't need to write this yourself. Libraries do it per language: graphile-worker or pg-boss for Node, Procrastinate for Python, GoodJob or Solid Queue for Ruby, River for Go, Oban for Elixir. Tell me your stack and I'll pick one.

**The others:**

- **Redis with a queue library loses:** it's a second service to run and keep available on two VMs. The job push sits outside your Postgres transaction, so a crash between commit and push loses the email. Depending on its persistence settings, a Redis restart can also drop queued jobs.
- **RabbitMQ loses:** it's a broker to run, monitor and learn, and it has the same gap between transaction and publish. Its routing and fan-out features help when many services exchange messages. They do nothing for one app sending three kinds of email.

Postgres runs out of room at thousands of jobs per second. Email volume for a web app stays far below that.
