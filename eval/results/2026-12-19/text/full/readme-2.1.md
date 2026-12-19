## Configuration

`api` reads these environment variables at start:

| Variable | Required | Default | Sets |
| --- | --- | --- | --- |
| `DATABASE_URL` | yes | none | PostgreSQL connection string, such as `postgres://api:secret@db.example.com:5432/notes` |
| `PORT` | no | `8080` | Port that the service listens on |
| `LOG_LEVEL` | no | `info` | Log level: `debug`, `info`, `warn` or `error` |
| `CORS_ORIGINS` | no | none (blocks every browser origin) | Comma-separated origins that browsers may call the service from, such as `https://web.example.com` |
| `SESSION_TTL` | no | `24h` | Time that a login stays valid, as a duration such as `12h` |

- Without `DATABASE_URL`, the service exits at start with `DATABASE_URL is not set`.
- To apply a changed variable, restart the service.
- To check the database connection, call `GET /healthz`.
  It answers 200 once the connection works and 503 before that.
