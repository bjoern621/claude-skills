Cache hashed static files and revalidate index.html

Every page load at https://example.com downloaded about 1.2 MB of scripts and styles again, since the `noCacheEverything` middleware sent `no-store` for every file.
This commit deletes that middleware.

Static files whose names carry a content hash, such as `app.3f9a2c.js`, get `Cache-Control: public, max-age=31536000, immutable`.
A changed file gets a new hash and with it a new name.
`index.html` gets `Cache-Control: no-cache`, meaning that the browser asks the server on each load whether the file changed.
A repeat visit downloads `index.html` (4 KB) alone.

`web/server_test.go` covers each header case with its own test.
