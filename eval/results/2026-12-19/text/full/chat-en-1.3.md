Most likely Node and nginx disagree on how long an idle connection between them stays open, and nginx sometimes sends a request down a connection that Node is closing at that moment.

## What happens

1. nginx keeps a pool of open connections to Node so it can skip a new TCP handshake per request. It keeps an idle one for up to 60 s (`keepalive_timeout` in the `upstream` block, default 60 s).
2. Node closes a connection that has sat idle for 5 s (`server.keepAliveTimeout`, default 5000 ms).
3. At 300 requests per second, most pooled connections stay busy, but now and then one sits idle for about 5 s. Node closes it. In the same few milliseconds nginx picks that connection for the next request and writes to it.
4. Node never reads that request. nginx sees the socket close before any response header arrives, logs "upstream prematurely closed connection while reading response header", and returns 502 to the client.

Your direct load test misses this because the load tool either keeps every connection busy, so none hits Node's 5 s idle limit, or it quietly reconnects. No proxy reuses a connection at the moment Node drops it.

## Fix

Make Node wait longer than nginx, so nginx always closes an idle connection first.

In Node:

```js
const server = app.listen(3000);
server.keepAliveTimeout = 65_000; // longer than nginx's 60 s
server.headersTimeout = 66_000;   // must exceed keepAliveTimeout
```

In nginx, state the pool settings explicitly so the numbers stay in sync:

```nginx
upstream api {
    server 127.0.0.1:3000;
    keepalive 32;
    keepalive_timeout 60s;
}

server {
    location / {
        proxy_pass http://api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
    }
}
```

Lowering nginx's `keepalive_timeout` to, say, 4s also works, as long as it stays below Node's value. Then you don't have to touch the app.

Don't rely on `proxy_next_upstream` to retry these. nginx does not retry POST, PATCH and other non-idempotent requests by default, so some 502s would remain.

## If your nginx config has no `keepalive` line

Without `keepalive` in the `upstream` block, nginx opens a fresh connection per request and this race can't happen. Then look elsewhere: Node restarting under load (check for crashes or OOM kills in the process manager log), or `server.requestTimeout` cutting off slow requests. Paste your `upstream` and `location` blocks and I'll check which case you're in.
