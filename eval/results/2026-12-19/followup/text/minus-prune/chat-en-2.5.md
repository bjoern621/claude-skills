**Best: a jobs table in PostgreSQL.**

- **Same transaction.** The app writes the job in the same transaction as the user row or the reset token. If the request rolls back, no email goes out. If it commits, the job exists. With Redis or RabbitMQ, a crash between the commit and the enqueue loses the email, or sends one for a user who was never saved.
- **Workers on both VMs.** `SELECT ... FOR UPDATE SKIP LOCKED` lets workers on both VMs pull from the table at once without taking the same job twice.
- **Enough capacity.** Sign-ups, resets and a weekly digest are a few jobs per second at peak. PostgreSQL handles that easily.
- **Nothing new to run.** You already have PostgreSQL, so there is no new service to deploy, monitor, back up or fail over.

The other two:

- **Redis with a queue library loses:** you add a second store, and the enqueue sits outside your database transaction. A Redis restart without persistence also drops the queued jobs.
- **RabbitMQ loses:** it is the heaviest of the three to operate, and you get the same transaction gap. Its strengths are routing, fan-out between services and very high throughput, and an email queue in one app uses none of them.

Libraries do the locking, retries and scheduling for you, so you don't write the table yourself. Which one depends on your stack:

| Stack | Library |
|---|---|
| Ruby/Rails | Solid Queue or GoodJob (Rails 8 ships Solid Queue on the database as its default) |
| Python | Procrastinate |
| Node | pg-boss or Graphile Worker |
| Go | River |
| Elixir | Oban |

How your three emails run on it, and what to set up for each:

1. **Password reset and sign-up confirmation.** The user waits for these emails, so a worker that polls every 5 to 10 seconds adds a visible delay. Use a library that wakes workers through `LISTEN/NOTIFY` (pg-boss, Graphile Worker, River, Oban, Procrastinate and GoodJob do), or set the poll interval to about 1 second.
2. **Weekly digest.** Two problems here:
   - **Duplicate runs.** If cron runs on both VMs, the digest goes out twice. Use the library's built-in cron, which runs a schedule once across all workers, or give the job a unique key per week.
   - **One job for everyone.** A single job for all recipients restarts from the beginning when it fails at recipient 4,000. Have the scheduled job enqueue one job per recipient, so each failure retries alone.
3. **Worker crash mid-send.** If a worker dies after the provider accepted the email but before the job is marked done, the job runs again and the user gets the email twice. Pass an idempotency key, such as the job ID, if your email provider accepts one (Postmark, SendGrid and SES variants do in some form).
4. **Table growth.** Finished jobs pile up. Turn on the library's cleanup of completed jobs, or delete them after a few days.

Tell me your language and framework and I'll set up the library and move the first email over.
