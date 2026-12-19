# Best: the jobs table in PostgreSQL

It's the best fit because **the job commits in the same transaction as the data it belongs to**. A sign-up inserts the user row and the "send confirmation" row together. If the sign-up rolls back, no email goes out. If it commits, the email can't be lost. With Redis or RabbitMQ you write to two systems, and a crash between the two writes leaves a user without a confirmation email, or an email for a user who doesn't exist.

Your volume is also small for a database: a few emails per request plus one weekly burst. Both VMs can pull from the same table without sending anything twice. Each worker claims rows with `SELECT … FOR UPDATE SKIP LOCKED`, so a row that one VM is working on is skipped by the other.

A smaller point: there is no new service to install, back up or monitor.

**Redis loses:** it's a second system that has to stay in step with PostgreSQL. You either accept the two-write gap above or add an outbox table anyway, and at that point you have a PostgreSQL jobs table plus Redis. Its speed doesn't matter at your volume.

**RabbitMQ loses:** it has the same two-write gap, plus a broker you have to run and keep highly available across your two VMs. That's built for routing many message types between many services, not for one app sending its own emails.

## What your users see

- **Sign-up or password reset:** the request inserts the job and returns at once. A worker on either VM picks the job up and sends it. With `LISTEN/NOTIFY` the worker wakes the moment the row commits, so the reset email arrives as fast as it does today, without the 3-second page load. With plain polling, delivery takes up to one poll interval, so keep it at 1–2 s.
- **A VM dies mid-send:** its transaction ends and the row lock drops. The other VM's worker picks the job up on its next pass.
- **Weekly digest:** a scheduled job inserts one row per recipient. Both VMs work through them in parallel. Tens of thousands of rows is routine for PostgreSQL.
- **SMTP is down:** the job fails and gets retried later with backoff. The user's request never waits for it.

There is one case every queue has, including Redis and RabbitMQ. If the email provider accepts the message and the worker crashes before marking the job done, the retry sends the email a second time. For confirmations and resets a rare duplicate is harmless. If you want to avoid it, pass the job ID as the idempotency key, which most providers (Postmark, SES, Resend) accept.

## Don't write it yourself

Use a library that already does the claiming, retries and scheduling on PostgreSQL:

| Your stack | Library |
|---|---|
| Ruby/Rails | Solid Queue or GoodJob |
| Python | Procrastinate |
| Node | pg-boss or Graphile Worker |
| Go | River |
| Elixir | Oban |

What is `web` written in? I can show the enqueue call and the worker setup for that library.
