**Best: a jobs table in PostgreSQL.** The handler writes the job in the same transaction as the data it belongs to, so a sign-up that rolls back never sends a confirmation, and a sign-up that commits always has its email queued. Both VMs run a worker that takes jobs with `SELECT ... FOR UPDATE SKIP LOCKED`, so each email goes out once even with two workers pulling at the same time. A few thousand emails a day puts no noticeable load on PostgreSQL. It's also already in your build, with no new service to run, back up or monitor.

**Redis with a queue library loses:** the job and the database row commit separately. If the handler commits the user and then crashes before it pushes to Redis, that user never gets the confirmation. Redis also adds a third service to keep alive, and if you run it on one of the two VMs and that VM dies, the queue dies with it.

**RabbitMQ loses:** it has the same split between the database commit and the enqueue, plus a broker to run and cluster. It pays off at tens of thousands of messages a second or with many services talking to each other. You have one app sending a handful of emails.

### What each user sees

- **Sign-up and password reset:** the request returns at once. A worker on either VM picks up the job and sends it. The user waits only for how often the worker checks. Polling every second, or waking on `LISTEN/NOTIFY`, keeps a reset email to a second or two, which matters because the user is sitting on the "check your inbox" page.
- **Weekly digest:** a scheduled job, at a time you choose, queues one email job per user. Both workers drain them in parallel, and no web request waits on any of it.
- **A VM goes down:** the other VM's worker keeps taking jobs. A job the dead worker had locked unlocks when its transaction ends, and the surviving worker picks it up.

### One case to handle

If a worker sends the email and crashes before it marks the job done, the job runs again and the user gets the email twice. For a confirmation or a reset, a duplicate does little harm. For the digest, store "digest sent for week N" per user and skip if it's already there.

### Don't write the table yourself

Use a library that already does the locking, retries and scheduling on PostgreSQL. Which one depends on what `web` is written in:

- Python: Procrastinate
- Node: graphile-worker
- Ruby/Rails: Solid Queue or GoodJob
- Go: River
- Elixir: Oban

Which language is `web` in? I can sketch the enqueue call in the sign-up handler and the worker setup for both VMs.
