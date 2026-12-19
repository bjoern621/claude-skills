# PostgreSQL jobs table

**Use a jobs table in PostgreSQL.** The email job commits in the same transaction as the data it belongs to, and you add no new server.

## How a sign-up runs

1. The handler inserts the user row and a `send_confirmation` job row in one transaction, then responds. The user's page loads at once.
2. A worker process on either VM claims the job with `SELECT ... FOR UPDATE SKIP LOCKED`. Two workers never claim the same row, so both VMs can run workers without coordinating.
3. The worker sends the email and marks the job done. If the mail provider is down, the job stays in the table and retries later. Only the email arrives late. Nobody's request waits.

Because the user row and the job row commit together, a rolled-back sign-up never sends an email. A committed sign-up never loses one.

## Your three emails

- **Password reset:** The user is waiting for this one. Pick a library that wakes workers with `LISTEN/NOTIFY` so the email goes out within about a second. Polling every 5 seconds adds that much delay.
- **Weekly digest:** A scheduled job inserts one job per user. Thousands of rows is a small load for PostgreSQL. Workers then send at the rate your mail provider allows.
- **One VM goes down:** The other VM's workers keep claiming jobs. A job that the dead worker held unlocks when its connection drops, or when the library's lease runs out, and runs again. This means the same email can occasionally go out twice. That is acceptable for these three emails.

## Why the others lose

- **Redis with a queue library loses** because it adds a server to run, secure and back up, and the enqueue sits outside your PostgreSQL transaction. If the handler enqueues and then rolls back, someone gets a confirmation for an account that doesn't exist. If it commits and the process crashes before the enqueue, the email is lost.
- **RabbitMQ loses** for the same transaction reason, and it is heavier to operate than Redis. Its strengths are routing between many services and high throughput, and three kinds of email need neither.

## Library

Use a library that already handles retries, scheduling and `SKIP LOCKED`. Which one depends on the language `web` is written in:

| Language | Library |
|---|---|
| Node | pg-boss or Graphile Worker |
| Python | Procrastinate |
| Ruby | GoodJob or Solid Queue |
| Go | River |
| Elixir | Oban |

Tell me the language and I'll sketch the job and the handler change.

A dedicated queue only starts to pay off at sustained hundreds of jobs per second. That is far beyond what sign-ups and digests produce.
