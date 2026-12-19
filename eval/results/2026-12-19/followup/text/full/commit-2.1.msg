Cache hashed static files and revalidate index.html

Every page load downloaded the scripts and styles again (about 1.2 MB), since the `noCacheEverything` middleware sent `Cache-Control: no-store` for every file.
Files whose names carry a content hash, such as `app.3f9a2c.js`, get `Cache-Control: public, max-age=31536000, immutable`.
A changed file gets a new hash and with it a new URL in `index.html`.
`index.html` gets `Cache-Control: no-cache`, meaning that the browser asks the server on each load whether the file changed.
A repeat visit downloads `index.html` alone (4 KB).
The `noCacheEverything` middleware is deleted.
`web/server_test.go` covers each header case in its own test.
