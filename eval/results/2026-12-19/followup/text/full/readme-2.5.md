## Configuration

`api` reads its settings from environment variables at start:

| Variable | Default | Sets |
|---|---|---|
| `DATABASE_URL` | required | The PostgreSQL connection string, such as `postgres://api:secret@db.example.com:5432/notes` |
| `PORT` | `8080` | The port that the service listens on |
| `LOG_LEVEL` | `info` | The log level: `debug`, `info`, `warn` or `error` |
| `CORS_ORIGINS` | empty | The origins that browsers may call the service from, comma-separated, such as `https://web.example.com` |
| `SESSION_TTL` | `24h` | How long a login stays valid, as a duration such as `12h` |

- Without `DATABASE_URL`, the service exits at start with `DATABASE_URL is not set`.
- With an empty `CORS_ORIGINS`, the service blocks every browser origin.
- To apply a changed setting, restart the service.
- To check the database connection, call `GET /healthz`.
  It answers 200 once the connection works and 503 before that.
