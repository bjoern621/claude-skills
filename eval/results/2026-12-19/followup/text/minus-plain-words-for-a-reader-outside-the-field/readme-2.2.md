## Configuration

`api` reads its settings from environment variables at start:

| Variable | Default | Effect |
|---|---|---|
| `DATABASE_URL` | none (required) | PostgreSQL connection string, such as `postgres://api:secret@db.example.com:5432/notes` |
| `PORT` | `8080` | Port that the service listens on |
| `LOG_LEVEL` | `info` | One of `debug`, `info`, `warn` or `error` |
| `CORS_ORIGINS` | empty | Comma-separated origins that browsers may call the service from, such as `https://web.example.com` |
| `SESSION_TTL` | `24h` | How long a login stays valid, as a duration such as `12h` |

- `DATABASE_URL` must be set. Without it, the service exits at start with "DATABASE_URL is not set".
- An empty `CORS_ORIGINS` blocks every browser origin.
- To apply a changed variable, restart the service.
- To check the database connection, call `GET /healthz`. It answers 200 once the connection works and 503 before that.
