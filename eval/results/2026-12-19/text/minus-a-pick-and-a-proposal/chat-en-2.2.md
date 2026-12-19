**Use a jobs table in PostgreSQL.** It removes the 3-second wait and adds nothing new to run on your two VMs.

## What happens on a sign-up

1. The user submits the form. The request handler inserts the user row and a job row ("send confirmation to user 812") in the same transaction, then responds. The user waits only for those two inserts, a few milliseconds.
2. A worker process runs on each VM. It asks PostgreSQL for the next pending job with `SELECT ... FOR UPDATE SKIP LOCKED`, so the two workers never pick the same job.
3. The worker calls your mail provider. That 3-second call now delays only the worker.
4. If the call fails, the worker leaves the row marked for a retry a minute later. The user already has their response.

The same transaction gives you something the other two options lack. If the sign-up rolls back, the job rolls back with it, so no email goes out for an account that doesn't exist. With Redis or RabbitMQ you'd commit to PostgreSQL and then publish to a second system, and a crash between those two steps loses the email or sends one for nothing.

## Libraries that do this for you

Pick the one that matches your stack:

- Node: pg-boss or Graphile Worker
- Python: Procrastinate
- Ruby/Rails: GoodJob or Solid Queue
- Go: River
- Elixir: Oban

Most of them also run cron-style schedules, which covers the weekly digest. Make sure the schedule runs once across both VMs. These libraries handle that with a lock in PostgreSQL.

## When the other two would make sense

- **Redis with a queue library** (BullMQ, Sidekiq, RQ): fits when you already run Redis or need thousands of jobs per second. Your load is a few emails per request, which PostgreSQL handles easily. Redis would be one more service to install, secure, back up and keep running on both VMs.
- **RabbitMQ**: fits when several separate services pass messages to each other with routing rules. One app sending its own emails doesn't need it, and it carries the most operational work of the three.

If you tell me the language and framework of `web`, I can sketch the table, the enqueue call in the handler and the worker setup for both VMs.
