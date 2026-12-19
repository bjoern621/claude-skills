## Configuration

`api` reads its settings from environment variables at start:

| Variable | Default | Sets |
|---|---|---|
| `DATABASE_URL` | none, required | The PostgreSQL connection string, such as `postgres://api:secret@db.example.com:5432/notes` |
| `PORT` | `8080` | The port that the service listens on |
| `LOG_LEVEL` | `info` | The log level: `debug`, `info`, `warn` or `error` |
| `CORS_ORIGINS` | empty | The origins that browsers may call the service from, comma-separated, such as `https://web.example.com`. Empty blocks every browser origin. |
| `SESSION_TTL` | `24h` | How long a login stays valid, as a duration such as `12h` |

- `DATABASE_URL` must be set.
  Without it, the service exits at start with "DATABASE_URL is not set".
- To apply a changed setting, restart the service.
- To check that `DATABASE_URL` reaches the database, call `GET /healthz`.
  It answers 200 once the database connection works and 503 before that.
