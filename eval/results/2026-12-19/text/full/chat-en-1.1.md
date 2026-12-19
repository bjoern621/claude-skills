**Likely cause: Node closes idle keep-alive connections after 5 seconds, and nginx keeps reusing them for up to 60 seconds.**

This applies if your nginx `upstream` block has a `keepalive` line, which most setups at this load do. Check that first.

## What happens to the failing 1%

1. nginx sends a request to `api` and gets the response. It keeps the TCP connection open in its pool for reuse. `keepalive_timeout` defaults to 60 s.
2. Node's `server.keepAliveTimeout` defaults to 5 s. When the connection has sat idle for 5 s, Node closes it.
3. nginx picks that same connection for a new request at about the same moment. The request goes out, Node's close arrives, and nginx gets no response header. It logs "upstream prematurely closed connection while reading response header" and returns 502.

At 300 requests per second, nginx's pool holds many connections and some of them sit idle for just over 5 s, so a small, steady share of requests hits this race.

Your direct load test doesn't show it because the load tool keeps every connection busy, so none of them reaches the 5 s idle limit.

## Fix

Make Node keep idle connections open longer than nginx does:

```js
const server = app.listen(port);
server.keepAliveTimeout = 65_000; // longer than nginx's 60 s
server.headersTimeout = 66_000;   // must be longer than keepAliveTimeout
```

Now nginx always gives up on an idle connection before Node closes it, so nginx never sends a request on a closing socket.

You can also go the other way: set `keepalive_timeout 4s;` inside the nginx `upstream` block, below Node's 5 s. Either works. Changing Node is more common, because it also covers load balancers in front of Node that use 60 s idle timeouts, such as AWS ALB.

## Check after the change

- The error log line should disappear. To confirm the cause before you deploy, run your load test with a pause of 6 to 10 s between bursts against the Node port. The errors should show up there too.
- `proxy_next_upstream` will not rescue these requests for POST. By default nginx retries only idempotent methods, so writes would keep failing until the timeouts are fixed.

If your upstream block has no `keepalive` line, nginx opens a fresh connection for every request and this race can't happen. In that case, send me the upstream block and the Node server setup, and check whether Node is crashing or restarting under load.
