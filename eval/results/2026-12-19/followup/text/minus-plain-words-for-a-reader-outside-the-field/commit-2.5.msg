Cache hashed static files and revalidate index.html

Every page load at https://example.com downloaded about 1.2 MB of scripts and styles again.
The middleware `noCacheEverything` sent `Cache-Control: no-store` for every file.

The server sends `Cache-Control: public, max-age=31536000, immutable` for static files whose names carry a content hash, such as `app.3f9a2c.js`.
A file of this kind changes its content only together with its name.
For `index.html`, the server sends `Cache-Control: no-cache`.
The browser asks the server on each load whether `index.html` changed.
A repeat visit downloads `index.html` (4 KB) alone.

This commit deletes `noCacheEverything`.
`web/server_test.go` covers each header case with its own test.
