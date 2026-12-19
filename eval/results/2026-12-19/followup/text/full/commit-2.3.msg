Cache hashed static files in the browser

Every page load downloaded about 1.2 MB of scripts and styles again, since the `noCacheEverything` middleware sent `Cache-Control: no-store` for every file.
The server sends `Cache-Control: public, max-age=31536000, immutable` for static files with a content hash in their name, such as `app.3f9a2c.js`.
For `index.html` it sends `Cache-Control: no-cache`, which makes the browser ask the server on each load whether the file changed.
A repeat visit downloads `index.html` (4 KB) alone.
The `noCacheEverything` middleware is deleted.
`web/server_test.go` checks each header case in its own test.
