## Configuration

`api` reads its settings from environment variables at start:

| Variable | Default | Sets |
|---|---|---|
| `DATABASE_URL` | Required | The PostgreSQL connection string, such as `postgres://api:secret@db.example.com:5432/notes` |
| `PORT` | `8080` | The port that the service listens on |
| `LOG_LEVEL` | `info` | The log level: `debug`, `info`, `warn` or `error` |
| `CORS_ORIGINS` | Empty (blocks every browser origin) | The origins that browsers can call the service from, comma-separated, such as `https://web.example.com` |
| `SESSION_TTL` | `24h` | How long a login stays valid, as a duration such as `12h` |

- Without `DATABASE_URL`, the service exits at start with the message `DATABASE_URL is not set`.
- To apply a changed variable, restart the service.
- To check the database connection, call `GET /healthz`.
  It answers 200 once the connection works and 503 before that.
