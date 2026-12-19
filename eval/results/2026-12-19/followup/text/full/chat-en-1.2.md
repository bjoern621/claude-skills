**What happens:** nginx and Node disagree on how long an idle connection between them stays open.

1. nginx keeps a pool of open connections to Node and reuses them for new requests (the `keepalive` directive in your `upstream` block).
2. Node closes any connection that has been idle for 5 seconds. That is the default `server.keepAliveTimeout`.
3. nginx keeps an idle connection for 60 seconds by default (`keepalive_timeout` in the `upstream` block).
4. Sometimes nginx picks a connection that has sat idle for almost exactly 5 seconds and sends a request on it. At the same moment Node closes it. nginx gets a closed socket instead of response headers, logs "upstream prematurely closed connection while reading response header", and the client gets a 502.

At 300 requests per second with a pool of connections, a few connections always sit idle long enough to hit that 5-second edge, so about 1% of requests land on one that Node is closing. Your direct load test doesn't show it because the load tool keeps its own connections busy, so they never reach 5 seconds idle. If one does, the tool opens a new connection without reporting an error.

**Fix:** make Node keep idle connections open longer than nginx does. Then nginx always closes first, and it never sends a request on a socket that Node is closing.

In Node, wherever you start the server:

```js
const server = app.listen(3000);
server.keepAliveTimeout = 65_000; // longer than nginx's 60 s
server.headersTimeout = 66_000;   // must exceed keepAliveTimeout
```

In nginx, make sure the pool is set up the way it's meant to be, with the timeout stated explicitly:

```nginx
upstream api {
    server 127.0.0.1:3000;
    keepalive 64;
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

You can get the same ordering from the other side by lowering nginx's `keepalive_timeout` to 4s and leaving Node alone. Raising Node's timeout lets connections get reused longer, so it's the better choice.

**Check it:** reload nginx, restart `api`, run the same 300 req/s load and count the lines with that message in the nginx error log. The count should drop to zero.

If 502s remain, look for a Node process that restarts or crashes under load, since that gives the same log line. Also note that nginx retries a failed request on another connection only for GET and other idempotent methods. A POST that hits this race always surfaces as a 502, so POST-heavy traffic shows the problem most.
