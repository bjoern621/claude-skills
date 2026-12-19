Cache hashed static files and revalidate index.html

Every page load at `https://example.com` downloaded about 1.2 MB of scripts and styles again, since the `noCacheEverything` middleware sent `no-store` for every file.
The server sends `Cache-Control: public, max-age=31536000, immutable` for static files whose names carry a content hash, such as `app.3f9a2c.js`.
A cached copy never goes stale, since a new build changes the hash in the file name.
For `index.html`, the server sends `Cache-Control: no-cache`.
The browser then asks the server before each use whether `index.html` changed.
A repeat visit downloads `index.html` alone (4 KB).
This commit deletes `noCacheEverything`.
`web/server_test.go` covers each header case with its own test.
