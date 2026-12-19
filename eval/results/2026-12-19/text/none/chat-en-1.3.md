This is almost certainly a **keep-alive timeout race between nginx and Node**.

## What's happening

If your nginx `upstream` block has `keepalive N;`, nginx keeps idle connections to Node open and reuses them. Two independent timers decide when an idle connection closes:

| Side | Setting | Default |
|---|---|---|
| Node | `server.keepAliveTimeout` | **5 s** |
| nginx | `keepalive_timeout` inside the `upstream` block | **60 s** |

Node closes idle sockets after 5 s, but nginx thinks they're still usable for up to 60 s. Sometimes nginx picks an idle connection and writes a request at the same moment Node closes it. The FIN or RST arrives before any response bytes, and nginx logs:

```
upstream prematurely closed connection while reading response header from upstream
```

and returns 502.

This explains your symptoms:
- **Only through nginx:** your load tester talking directly to Node either keeps connections constantly busy or opens fresh ones. It doesn't reuse sockets that have sat idle for about 5 s.
- **About 1% under load:** at 300 req/s, the pool has many connections, and some go idle just long enough to hit the race window.
- **No retry:** nginx won't retry the request on another upstream if it was already sent, and by default it never retries non-idempotent methods like POST.

## Fix

The rule is that **the upstream (Node) must keep idle connections open longer than the proxy (nginx) does.** Then nginx always closes first, and closing first is safe.

**Option A: raise Node's timeouts (most common fix)**

```js
const server = app.listen(port);

server.keepAliveTimeout = 65_000;  // > nginx upstream keepalive_timeout (60s)
server.headersTimeout   = 66_000;  // must be > keepAliveTimeout
```

`headersTimeout` matters. If it's lower than `keepAliveTimeout`, Node can still drop the connection early. This was a well-known bug source in Node 10–12, and it's still good practice to set it explicitly.

**Option B: lower nginx's upstream idle timeout**

```nginx
upstream api_backend {
    server 127.0.0.1:3000;
    keepalive 64;
    keepalive_timeout 4s;   # < Node's 5s default
}

server {
    location / {
        proxy_pass http://api_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";   # required for upstream keepalive
    }
}
```

Doing both is fine, as long as nginx's value is lower than Node's.

## Other things to check if it persists

1. **`server.maxRequestsPerSocket`**: if it's set, Node closes a socket after N requests, which causes the same kind of race. Remove it or handle it on the nginx side with `keepalive_requests` set lower than Node's limit.
2. **Process restarts or crashes**: with PM2 or cluster mode, a worker that dies or reloads mid-request also produces this exact log line. Check whether the 502 timestamps line up with restarts or OOM kills (`dmesg`, PM2 logs).
3. **Something in between**: a Docker proxy, a cloud load balancer, or a sidecar between nginx and Node has its own idle timeout, and the same rule applies to it.
4. **Optional safety net** (idempotent requests only):
   ```nginx
   proxy_next_upstream error timeout http_502;
   ```
   This only helps with multiple upstream servers, and it hides the problem rather than fixing it.

## Verifying

After the change, rerun the load through nginx and watch:

```sh
tail -f /var/log/nginx/error.log | grep "prematurely closed"
```

If the timeouts were the cause, the 502s should drop to zero. If some remain, compare their timestamps against Node restarts (item 2 above).
