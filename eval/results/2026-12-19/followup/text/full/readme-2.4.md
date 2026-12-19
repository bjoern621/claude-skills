## Configuration

`api` reads its settings from environment variables at start:

| Variable | Default | Effect |
| --- | --- | --- |
| `PORT` | `8080` | Port that the service listens on |
| `DATABASE_URL` | None, required | PostgreSQL connection string, such as `postgres://api:secret@db.example.com:5432/notes` |
| `LOG_LEVEL` | `info` | Log level: `debug`, `info`, `warn` or `error` |
| `CORS_ORIGINS` | Empty, blocks every browser origin | Comma-separated origins that browsers can call the service from, such as `https://web.example.com` |
| `SESSION_TTL` | `24h` | Time that a login stays valid, as a duration such as `12h` |

- `DATABASE_URL` must be set. Without it, the service exits at start with `DATABASE_URL is not set`.
- A changed variable takes effect after a restart.
- To check the database connection, call `GET /healthz`. It answers 503 until the connection works, then 200.
