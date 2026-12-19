This is almost certainly a **keep-alive timeout race** between nginx and Node.

## What's happening

When nginx keeps idle connections open to your upstream (`keepalive` in the `upstream` block), two timers apply to each idle connection:

- **Node** closes idle keep-alive sockets after `server.keepAliveTimeout`, which defaults to **5 seconds**.
- **nginx** keeps idle upstream connections for `keepalive_timeout` in the `upstream` block, which defaults to **60 seconds**.

So nginx assumes a connection is still usable after Node has decided to close it. At some point nginx sends a request on a socket just as Node closes it. Node never reads the request, and nginx sees the connection close before any response header arrives. That produces exactly your error: `upstream prematurely closed connection while reading response header`.

It's rare (about 1%) because it only happens when a request lands in that small window. It's load-dependent because more connections in the pool means more races. Your direct load test doesn't hit it because the load tool usually keeps every connection busy (so none sits idle for 5s) or opens fresh connections.

nginx won't retry these by default for non-idempotent requests (POST, PATCH), so they surface as 502s.

## Fix

**1. Make Node's keep-alive timeout longer than nginx's.** This is the main fix.

```js
const server = app.listen(port);

server.keepAliveTimeout = 65_000; // must exceed nginx upstream keepalive_timeout (60s)
server.headersTimeout   = 66_000; // must exceed keepAliveTimeout
```

The `headersTimeout > keepAliveTimeout` part matters. Some Node versions otherwise kill the socket on the headers timer and recreate the same race.

**2. Alternatively, or in addition, shorten nginx's side** so nginx always gives up on the connection first:

```nginx
upstream api_backend {
    server 127.0.0.1:3000;
    keepalive 64;
    keepalive_timeout 4s;   # shorter than Node's 5s default
}

server {
    location / {
        proxy_pass http://api_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";   # required for upstream keepalive to work
    }
}
```

The rule is: **whoever closes idle connections must be the client (nginx), not the server (Node).** Either fix enforces that. Doing both is fine.

**3. Optional safety net:** let nginx retry on a different connection.

```nginx
proxy_next_upstream error timeout;
# Only if your POST/PATCH handlers are safe to replay:
# proxy_next_upstream error timeout non_idempotent;
```

Don't enable `non_idempotent` unless replaying a POST can't cause double writes. Fixes 1 and 2 remove the root cause, so you shouldn't need it.

## How to confirm

- In the nginx access log, check that the 502s have `$upstream_response_time` near `0.000` and `$upstream_connect_time` of `-` or `0`. That means a reused connection died immediately, not a slow or crashed backend.
- Check that the Node process isn't restarting or crashing. Restarts give a similar error, but you'd see bursts rather than a steady trickle.
- After raising `keepAliveTimeout` to 65s, rerun the load test. The 502s should disappear.

If they don't, send me your nginx `upstream`/`location` config and how the Node server is created (plain `http`, Express, Fastify, behind PM2/cluster, etc.) and I'll look further.
