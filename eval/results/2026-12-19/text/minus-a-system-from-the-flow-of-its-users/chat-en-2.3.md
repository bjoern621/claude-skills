# Use a jobs table in PostgreSQL

It fits your three emails and your two VMs, with nothing new to run.

- **The job and the data commit together.** The sign-up handler inserts the user row and the "send confirmation" job in one transaction. If the transaction rolls back, no email goes out. If it commits, the email is guaranteed to be queued.
- **Both VMs can run workers safely.** Each worker takes a job with `SELECT … FOR UPDATE SKIP LOCKED`. Two workers never take the same row. If a worker dies mid-job, its lock drops and the other VM picks the job up.
- **Password resets go out right away.** The handler sends `NOTIFY` after the insert, and idle workers wake on `LISTEN` within milliseconds instead of waiting for the next poll.
- **The weekly digest is a scheduled job.** It runs once a week and inserts one "send digest" job per user. A few thousand rows a week is light work for PostgreSQL.
- **Your backups already cover the queue.** Pending jobs live in the same database you back up and monitor today.

Rails 8 made this the default with Solid Queue, and 37signals runs HEY's background jobs on a database table.

A library does the locking, retries and scheduling for you. Which one depends on your language:

| Language | Library |
|---|---|
| Ruby | Solid Queue, GoodJob |
| Python | Procrastinate |
| Node | pg-boss, Graphile Worker |
| Go | River |
| Elixir | Oban |
| Java | JobRunr, db-scheduler |

Tell me what `web` is written in and I'll give you the setup steps.

## Why the other two lose

- **Redis with a queue library:** it adds a server to install, secure and back up, and it has to be reachable from both VMs. The handler also can't enqueue in the same transaction as the user row. A sign-up that rolls back can still send its confirmation email, and a crash between the commit and the enqueue loses the email.
- **RabbitMQ:** it has the same two drawbacks, plus more to operate. You also have to build delayed retries and the weekly schedule yourself, since RabbitMQ has no built-in delayed jobs or recurring schedule. It pays off for very high message rates or for routing messages between many services, and you have neither.

## One case every option shares

A worker can crash after the mail server accepts the email but before the job is marked done. The job then runs again, and the user gets the email twice. For confirmations and resets a duplicate is harmless. For the digest, record each user's digest week and skip users who already have it.
