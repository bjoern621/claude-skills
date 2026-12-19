**Best: a jobs table in PostgreSQL.** The job row commits in the same transaction as the user row, so a rolled-back sign-up never sends a confirmation, and a committed one never loses its email. Workers on both VMs share the table with `SELECT ... FOR UPDATE SKIP LOCKED`, so each job runs once without a separate coordinator. It also adds nothing to run, back up or monitor, since PostgreSQL is already there.

- **Redis with a queue library loses:** the enqueue sits outside your database transaction, so a crash between `COMMIT` and `LPUSH` drops the email, or a rollback after the push sends a confirmation for a user who doesn't exist. It also adds a server that needs persistence settings to keep jobs across a restart.
- **RabbitMQ loses:** the same transaction gap as Redis, plus a broker to operate. Its strengths (routing, very high throughput, many consumers across services) go unused at a few emails per request.

Rails made the same call: since Rails 8, the default job backend (Solid Queue) is a database table.

**How your three emails run on it:**

1. **Sign-up confirmation:** the handler inserts the user and the job in one transaction and returns in milliseconds. A worker picks the job up and sends it.
2. **Password reset:** the user waits for this one, so polling every 5 seconds feels slow. Fix: have the handler run `NOTIFY` on insert and the workers `LISTEN`, which brings pickup to well under a second. Most libraries below do this already.
3. **Weekly digest:** two VMs each running a cron would enqueue it twice. Fix: give each job a unique key such as `digest:{user_id}:{iso_week}` with a unique index, so the second insert is a no-op. Or use the library's built-in cron, which takes a lock. Enqueue one job per user rather than one job that loops over everyone, so one bad address doesn't stop the rest and retries stay small.

**Across all three:** set a retry limit with backoff for SMTP failures, and move a job to a failed state after the last try so you can see it. A worker can crash after the mail provider accepts the email but before the job is marked done. That resends the email once, which is acceptable for these three types.

**Libraries by language,** so you don't write the locking yourself:

| Language | Library |
|---|---|
| Node | pg-boss, Graphile Worker |
| Python | Procrastinate |
| Ruby | Solid Queue, GoodJob |
| Go | River |
| Elixir | Oban |

Which language is `web` written in? With that I can sketch the table or the library setup for your handlers.

**When to revisit:** move to Redis or RabbitMQ once jobs reach thousands per second, or once services outside `web` need to consume them. Neither applies to transactional email on two VMs.
