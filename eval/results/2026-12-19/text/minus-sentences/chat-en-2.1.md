# Best: a jobs table in PostgreSQL

**The job commits with the data.** The request handler inserts the job row in the same transaction as the new user or the reset token. If the transaction rolls back, the job is gone too. If it commits, the job is saved. You never email someone whose sign-up failed, and you never lose a reset email for a token that exists.

**Both VMs can run workers safely.** Each worker claims jobs with `SELECT … FOR UPDATE SKIP LOCKED`. Two workers never take the same row, and the jobs are spread across both VMs.

**It handles your volume easily.** Sign-ups, resets and a weekly digest add up to a few jobs per second at peak. PostgreSQL handles thousands.

**There's nothing new to run.** You already back up, monitor and fail over this database.

## How each email flows

- **Sign-up:** the handler inserts the user and a `send_confirmation` job, commits and responds right away. The 3 seconds disappear from the request.
- **Password reset:** the user is waiting at their inbox, so a worker that polls every 10 s feels slow. Have the handler send `NOTIFY jobs` on commit. Workers `LISTEN` on that channel, wake up at once and send within a second.
- **Weekly digest:** a scheduled job runs once a week and inserts one job per user. The workers on both VMs send them in parallel. Sign-up and reset jobs get a higher priority so the digest doesn't delay them.
- **Failure:** if the email provider times out, the job stays in the table and retries with backoff. After N attempts it's marked failed, and you can query it.

A worker can crash after the provider accepts the email but before it marks the job done. The job then runs again and the email goes out twice. All three options have this problem. Pass the job ID as an idempotency key if your provider supports one.

You don't need to write this yourself. Most stacks have a library for it: Solid Queue or GoodJob (Rails), pg-boss or Graphile Worker (Node), River (Go), Procrastinate (Python), Oban (Elixir).

## Why the others lose

**Redis with a queue library** (Sidekiq, BullMQ, RQ) means one more service to run, back up and keep highly available across two VMs. The enqueue also can't join your PostgreSQL transaction. You either push before commit and risk emailing a rolled-back sign-up, or push after commit and lose the job if the process dies in between.

**RabbitMQ** has the same transaction gap. On top of that, it's heavier to run (exchanges, clustering, its own monitoring), and its routing and throughput are far beyond what three email types need.

Switch to a dedicated broker only when job volume reaches thousands per second, or when other services that don't share your database need to consume the jobs.
