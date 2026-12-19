Cache hashed static files and revalidate index.html

Every page load at https://example.com downloaded about 1.2 MB of scripts and styles again, since the `noCacheEverything` middleware sent `no-store` for every file.
Static files whose names carry a content hash, such as `app.3f9a2c.js`, take `Cache-Control: public, max-age=31536000, immutable`.
A browser keeps them without asking the server, since a changed file gets a new hash in its name.
`index.html` takes `Cache-Control: no-cache`: the browser asks the server on each load whether it changed.
A repeat visit downloads `index.html` (4 KB) alone.
The `noCacheEverything` middleware goes.
`web/server_test.go` covers each header case with its own test.
