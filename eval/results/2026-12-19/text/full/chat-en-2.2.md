**Best: a jobs table in PostgreSQL.** The handler writes the email job in the same transaction as the data it belongs to. A sign-up commits the user row and the confirmation job together, or neither. No email goes out for a sign-up that rolled back, and no committed sign-up loses its email. It also adds no new service to run, back up or monitor on your two VMs. Your email volume (sign-ups, resets, one digest a week) is far below what a Postgres queue handles.

**Redis loses:** it's a second service to keep running, and the job goes in outside your database transaction. If the handler pushes to Redis and the commit then fails, the user gets a confirmation for an account that doesn't exist. If it commits first and crashes before the push, the email is lost.

**RabbitMQ loses:** it has the same transaction gap as Redis, with even more to operate. Its strengths are routing and high throughput between many services, and your app needs neither.

**How it runs for your users:**

- **Sign-up:** the handler inserts the user and a job row in one commit and responds right away. The 3 seconds disappear from the request.
- **Pickup:** a worker process runs on each VM. Each one claims jobs with `SELECT ... FOR UPDATE SKIP LOCKED`, so the two VMs never take the same job and no email goes out twice. If one VM is down, the other works through the whole queue.
- **Password reset:** the user is waiting for this one in their inbox. Have workers wake on `LISTEN/NOTIFY` so they pick up a new job within milliseconds. Polling every few seconds would add that delay to every reset.
- **SMTP failure:** the job stays in the table and gets retried with backoff. Today the request would fail or the email would be silently lost.
- **Weekly digest:** both VMs run the scheduler, so give the digest job a unique key per week (e.g. `digest:2026-W51`). The second insert is then rejected and the digest goes out once.

**Libraries that do this for you:**

| Language | Library |
|---|---|
| Python | procrastinate |
| Ruby | good_job or solid_queue |
| Node | pg-boss |
| Go | river |
| Elixir | Oban |
| Java | db-scheduler or JobRunr |

All of these handle locking, retries and scheduling. Tell me what `web` is written in and I'll sketch the setup.
