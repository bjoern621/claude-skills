kind: commit

Write the commit message (subject line and body) for this change.

Summary of the diff:
- `web/server.go`: static files whose names carry a content hash (`app.3f9a2c.js`) get `Cache-Control: public, max-age=31536000, immutable`.
- `index.html` gets `Cache-Control: no-cache`, so a browser asks the server each time whether it changed.
- The old middleware `noCacheEverything`, which sent `no-store` for every file, is deleted.
- Before this change, every page load at `https://example.com` downloaded about 1.2 MB of scripts and styles again. After it, a repeat visit downloads only `index.html` (4 KB).
- `web/server_test.go`: one test per header case.

Reply with the commit message alone.
