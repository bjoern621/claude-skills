## Configuration

The service reads its settings from environment variables at start:

| Variable | Sets | Format | Default |
|---|---|---|---|
| `DATABASE_URL` | The database that stores the notes | PostgreSQL connection string, such as `postgres://api:secret@db.example.com:5432/notes` | None, must be set |
| `PORT` | The port that the service listens on | Port number | `8080` |
| `LOG_LEVEL` | The detail of the log | `debug`, `info`, `warn` or `error` | `info` |
| `CORS_ORIGINS` | The origins that browsers may call the service from | Comma-separated list, such as `https://web.example.com` | Empty |
| `SESSION_TTL` | How long a login stays valid | Duration, such as `12h` | `24h` |

- Without `DATABASE_URL`, the service exits at start with "DATABASE_URL is not set".
- With an empty `CORS_ORIGINS`, the service blocks every browser origin.
- To apply a changed setting, restart the service.
- To check that the service reaches the database, call `GET /healthz`.
  It answers 200 once the connection works and 503 before that.
