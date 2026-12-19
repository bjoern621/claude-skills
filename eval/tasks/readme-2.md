kind: readme

Write the README section "Configuration" for `api`, a small HTTP service that stores notes.

Facts about the service:
- It reads its settings from environment variables at start.
- `PORT`: the port it listens on, default 8080.
- `DATABASE_URL`: a PostgreSQL connection string such as `postgres://api:secret@db.example.com:5432/notes`. Required. Without it the service exits at start with the message "DATABASE_URL is not set".
- `LOG_LEVEL`: one of `debug`, `info`, `warn`, `error`, default `info`.
- `CORS_ORIGINS`: a comma-separated list of origins that browsers may call the service from, such as `https://web.example.com`. Empty by default, which blocks every browser origin.
- `SESSION_TTL`: how long a login stays valid, as a duration such as `12h`, default `24h`.
- `GET /healthz` answers 200 once the database connection works and 503 before that.

Reply with the Markdown section alone.
