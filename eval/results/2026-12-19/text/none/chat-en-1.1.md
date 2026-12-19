# Most likely cause: a keep-alive race between nginx and Node

This is a common failure, and your symptoms fit it closely.

1. nginx keeps idle **keep-alive connections** open to your Node upstream (via `keepalive` in the `upstream` block) and reuses them.
2. Node's HTTP server closes idle keep-alive sockets after **`server.keepAliveTimeout` = 5 seconds** by default.
3. nginx's upstream `keepalive_timeout` defaults to **60s**, so nginx thinks the connection is still usable much longer than Node does.
4. Sometimes nginx writes a new request onto a socket at the same moment Node closes it. Node never reads the request, the socket gets a FIN or RST, and nginx logs:
   `upstream prematurely closed connection while reading response header from upstream` → **502**.

It gets worse under load because there are more pooled connections and more reuse, so the timing collides more often. A small percentage like 1% is typical.

Hitting Node directly doesn't show it because your load tool usually opens fresh connections or handles reuse differently. The race only appears when a long-lived pool reuses sockets that Node has already timed out.

## Fix

The rule: **the upstream (Node) must keep idle connections open longer than the proxy (nginx) does.** Choose one approach, or both.

### Option A: Raise Node's timeouts (recommended)

```js
const server = app.listen(port);

// Must be greater than nginx's upstream keepalive_timeout (default 60s)
server.keepAliveTimeout = 65_000;   // 65s
// Must be greater than keepAliveTimeout, or Node can still cut connections
server.headersTimeout   = 66_000;   // 66s
```

`headersTimeout` must be larger than `keepAliveTimeout`. Otherwise you can hit a similar race through a different timer.

If you use Fastify, Koa, NestJS, etc., set these on the underlying `http.Server`. Fastify, for example, has a `keepAliveTimeout` option.

### Option B: Lower nginx's upstream idle timeout

```nginx
upstream api_backend {
    server 127.0.0.1:3000;
    keepalive 64;
    keepalive_timeout 4s;     # shorter than Node's 5s default
}

server {
    location / {
        proxy_pass http://api_backend;
        proxy_http_version 1.1;          # required for upstream keepalive
        proxy_set_header Connection "";  # don't forward "Connection: close"
    }
}
```

### Optional: Retries as a safety net

```nginx
proxy_next_upstream error timeout;
proxy_next_upstream_tries 2;
```

By default nginx **won't retry non-idempotent requests** (POST, PATCH) after sending them. Retrying them requires `non_idempotent`, which risks duplicate writes. Treat retries as a mitigation, not the fix.

## How to confirm

- Check your nginx config for `keepalive` in the `upstream` block, plus `proxy_http_version 1.1`. If upstream keepalive is configured and Node uses default timeouts, this is almost certainly the cause.
- Log `server.keepAliveTimeout` at startup.
- After applying the fix, rerun the 300 rps test. The 502s should drop to zero.

## If it persists, other causes to check

- **Node process crashes or restarts** under load, e.g. unhandled exceptions or OOM kills. Check process uptime, `dmesg`, and PM2/systemd logs.
- **`server.maxRequestsPerSocket`** or `server.requestTimeout` set low. Node 18+ defaults `requestTimeout` to 300s.
- **Code that destroys sockets** or calls `res.socket.end()` early.
- **Cluster or PM2 reloads** during the test.

If you share your nginx `upstream`/`location` blocks and how you create the Node server, I can point at the exact lines to change.
