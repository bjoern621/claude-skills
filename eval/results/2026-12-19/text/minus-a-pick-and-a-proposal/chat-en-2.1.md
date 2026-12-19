**Use a jobs table in PostgreSQL.** You already run it on both VMs, so the queue adds no new service to install, back up or monitor.

## What the user sees

1. A user signs up. The request handler inserts the user row and a `send_email` job row in the same transaction, then returns. The user waits for two inserts, a few milliseconds.
2. A worker process on VM 1 or VM 2 picks up the job within about a second, using `SELECT ... FOR UPDATE SKIP LOCKED`. That lock lets both VMs run workers without ever claiming the same job, so nobody gets the email twice.
3. The worker talks to your mail provider for the 3 seconds that the request used to wait. Nobody waits on it.
4. If the mail provider is down, the job stays in the table and the worker retries later. Before, that request would have failed or the email would have been lost.

The shared transaction in step 1 is something Redis and RabbitMQ can't give you. If the sign-up rolls back, the job rolls back with it, so you never email someone whose account doesn't exist. If the sign-up commits, the job is committed too and can't get lost between "saved user" and "pushed to Redis".

## The weekly digest

Most jobs-table libraries have cron-style scheduling. Once a week a job runs that queues one `send_digest` job per user, and the workers spread those across both VMs.

## Libraries, by language

Pick one of these instead of writing the locking and retries yourself:

- Node: pg-boss or Graphile Worker
- Python: Procrastinate
- Ruby/Rails: Solid Queue or GoodJob
- Go: River
- Elixir: Oban
- Java: JobRunr or db-scheduler

## When the other two would win

- **Redis with a queue library (BullMQ, Sidekiq, RQ):** when you push thousands of jobs per second, or already run Redis for caching. Sign-up and reset emails won't come close to that load.
- **RabbitMQ:** when several separate services pass messages to each other with routing rules. For one app sending its own emails, it's a broker to operate with little gain.

If you tell me the language `web` is written in, I can sketch the job definition and the change to the sign-up handler.
