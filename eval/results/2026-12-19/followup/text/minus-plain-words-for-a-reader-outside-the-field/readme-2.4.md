## Configuration

`api` reads its settings from environment variables at start:

| Variable | What it sets | Accepted values | Default |
|---|---|---|---|
| `DATABASE_URL` | Database that stores the notes | PostgreSQL connection string, such as `postgres://api:secret@db.example.com:5432/notes` | None, must be set |
| `PORT` | Port that the service listens on | Port number | `8080` |
| `LOG_LEVEL` | Lowest level that gets logged | `debug`, `info`, `warn` or `error` | `info` |
| `CORS_ORIGINS` | Origins that browsers may call the service from | Comma-separated origins, such as `https://web.example.com` | Empty |
| `SESSION_TTL` | How long a login stays valid | Duration, such as `12h` | `24h` |

- Without `DATABASE_URL`, the service exits at start with "DATABASE_URL is not set".
- An empty `CORS_ORIGINS` blocks every browser origin.
- To apply a changed variable, restart the service.
- `GET /healthz` answers 200 once the database connection works and 503 before that.
