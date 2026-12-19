Cache hashed static files in the browser for a year

Every page load at https://example.com downloaded about 1.2 MB of scripts and styles again, since the `noCacheEverything` middleware sent `Cache-Control: no-store` for every file.
This change deletes that middleware.

Files whose names carry a content hash, such as `app.3f9a2c.js`, get `Cache-Control: public, max-age=31536000, immutable`.
A changed file gets a new hash in its name, which the browser fetches as a new file.
`index.html` gets `Cache-Control: no-cache`: the browser asks the server on each load whether it changed.
A repeat visit downloads `index.html` (4 KB) alone.

`web/server_test.go` covers each header case with its own test.
