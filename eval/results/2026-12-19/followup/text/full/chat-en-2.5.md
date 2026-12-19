**Best: a jobs table in PostgreSQL.** The job gets saved in the same transaction as the data that caused it, and your two VMs can share the work safely.

**Why it wins**

- **Saved together or not at all.** Your sign-up handler inserts the user row and the "send confirmation" job row in one transaction. If the sign-up rolls back, the job disappears with it. If it commits, the job is guaranteed to exist. With Redis or RabbitMQ, the handler writes to two systems. A crash between the two writes leaves you with a user who never gets the email, or an email for a user who doesn't exist.
- **Both VMs work the queue.** Run a worker process on each VM. Each one claims jobs with `SELECT ... FOR UPDATE SKIP LOCKED`, so two workers never pick up the same row. If a VM dies mid-job, its transaction rolls back and the other VM picks the job up.
- **Your volume is small.** Sign-ups, resets and one weekly digest add up to a few thousand rows a week at most. PostgreSQL handles that easily.
- It also means no new service to run, back up and monitor on two VMs.

**What the user sees afterwards:** they click "Sign up", the page returns in milliseconds, and a worker sends the email a moment later. Nobody waits on SMTP anymore.

**Checking your three cases**

- **Password reset:** the user is waiting for this one. Have workers use `LISTEN/NOTIFY` (or poll every second) so it goes out within about a second, and give it a higher priority than the digest.
- **Weekly digest:** a scheduled job inserts one job per recipient. A slow mail provider then delays only digest jobs, and resets still jump ahead because of their priority.
- **Duplicates:** if a worker sends the email and crashes before committing, the job runs again and the user gets the email twice. All three options behave this way. Store your mail provider's message ID, or pass it an idempotency key, if duplicates matter.

**Library, depending on your language:** Oban (Elixir), Solid Queue or GoodJob (Rails), pg-boss (Node), River (Go), Procrastinate (Python). Rails 8 ships Solid Queue as its default for exactly this setup: a database-backed queue with no Redis.

**Why the others lose**

- **Redis + queue library:** jobs are written outside your database transaction, so they can be lost or orphaned. It's also a new service to keep running and persisted.
- **RabbitMQ:** the same two-system problem, plus the most operations work of the three. Its routing and throughput suit many services exchanging messages, which a single app sending emails doesn't need.

Which language is `web` written in? I can sketch the table and worker loop for it.
