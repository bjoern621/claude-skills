# Best: a jobs table in PostgreSQL

Your web handler writes a row to a `jobs` table in the same transaction that creates the user or the reset token. If that transaction rolls back, the email row goes with it. If it commits, the email is guaranteed to be queued. Redis and RabbitMQ can't give you that, because the enqueue and the database write happen in two separate systems.

**How it runs on your two VMs:**

1. A request on VM 1 inserts the user and a `send_signup_confirmation` row, commits, and returns in milliseconds.
2. A worker process runs on each VM. Each one claims a row with `SELECT ... FOR UPDATE SKIP LOCKED`. A row locked by VM 1's worker is invisible to VM 2's worker, so no email goes out twice.
3. The worker sends the email and deletes the row (or marks it done). If the SMTP server times out, the row goes back with `run_at` pushed a minute later, and the next free worker retries it.

**Your three emails in this design:**

- **Sign-up confirmation**: queued in the sign-up transaction, so no email ever goes out for a sign-up that failed.
- **Password reset**: the user is staring at their inbox. A worker that polls every 5 seconds makes them wait. Have the worker listen with `LISTEN`/`NOTIFY` (most libraries do this), and it picks up the row within milliseconds of the commit.
- **Weekly digest**: one scheduled job runs on Monday morning and enqueues one row per recipient. If 30 of 10,000 sends fail, only those 30 retry. Make that scheduled job unique per week, so both VMs firing it doesn't send everyone two digests. Most libraries have a cron feature with this built in.

At your volume, the load on PostgreSQL won't matter. A few thousand rows a week is nothing. Tables like this become a problem only at thousands of jobs per second.

**A library for your language** so you don't write the locking and retries yourself:

- Ruby: GoodJob or Solid Queue
- Python: Procrastinate
- Node: pg-boss or Graphile Worker
- Go: River
- Elixir: Oban

Tell me your stack and I'll sketch the setup.

**The other two lose:**

- **Redis with a queue library** (Sidekiq, BullMQ, RQ) loses because it's a new server that both VMs depend on, and it needs backups and monitoring. It also can't join your sign-up transaction: if the job is queued before the commit, a worker can send a confirmation for a user who doesn't exist yet. If it's queued after the commit, a crash in between loses the email.
- **RabbitMQ** has the same two problems as Redis, plus a cluster to run and a protocol to learn. It pays off when several services exchange messages, and you have one app sending email.
