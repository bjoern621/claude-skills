# Use a jobs table in PostgreSQL

For three kinds of email on two VMs that already share a PostgreSQL database, a jobs table does the job with no new server to run, back up or monitor.

## How it works for your users

1. A user submits the sign-up form. The handler creates the user row and, in the same transaction, inserts a row into `jobs` ("send confirmation to user 4812").
2. The handler commits and responds. The user waits only for those two inserts, a few milliseconds instead of 3 seconds.
3. A worker process on each VM polls `jobs` and claims one row with `SELECT ... FOR UPDATE SKIP LOCKED`. That clause lets the two VMs claim different rows, so one email never goes out twice.
4. The worker calls your mail provider. On success it deletes the row or marks it done. On failure the row stays, with a retry time set a few minutes out.

The confirmation reaches the user a second or two after the page loads.

## Why the shared transaction matters

- If sign-up fails and the transaction rolls back, the job row disappears with it. No confirmation goes out for an account that doesn't exist.
- If the commit succeeds, the job row is saved on disk. With Redis or RabbitMQ, the handler commits to PostgreSQL and then pushes to the queue in a separate step. A crash between those two steps loses the email, and a push before the commit can send an email for a rolled-back user.

## The weekly digest

A scheduled job runs once a week and inserts one row per recipient. The workers then work through them at whatever pace your mail provider allows. One failed address gets retried on its own, and the other recipients don't have to wait for it.

## Use a library instead of writing it yourself

Retries, backoff, scheduling and cleanup of finished jobs are already built in these libraries:

- Node: pg-boss or Graphile Worker
- Python: Procrastinate
- Ruby/Rails: GoodJob or Solid Queue
- Go: River
- Elixir: Oban

## When Redis or RabbitMQ would pay off

- You need tens of thousands of jobs per second, far above what email sending produces.
- Jobs have to flow between services written in different languages, or several consumers need the same message (RabbitMQ's routing).
- You already run Redis for caching and your framework's queue library expects it.

None of these matches what you've described, so the PostgreSQL table is the simplest option that holds up. Which language is `web` written in? I can then sketch the table and the worker with the matching library.
