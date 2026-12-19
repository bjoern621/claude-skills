kind: chat-en

My Node service `api` sits behind nginx at `https://api.example.com`. Under load (around 300 requests per second) nginx returns 502 for maybe 1% of requests, but when I hit the Node port directly with the same load I see no errors. The nginx error log says "upstream prematurely closed connection while reading response header from upstream". What is going on and how do I fix it?
