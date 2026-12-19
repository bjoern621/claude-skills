Cache hashed static files and revalidate index.html

Every page load downloaded about 1.2 MB of scripts and styles again, because the middleware `noCacheEverything` sent `no-store` for every file.
The middleware is deleted.
Static files with a content hash in their name, such as `app.3f9a2c.js`, get `Cache-Control: public, max-age=31536000, immutable`.
A changed file gets a new hash in its name and with it a new URL.
`index.html` gets `Cache-Control: no-cache`, meaning that the browser asks the server on each load whether it changed.
Through it, the browser learns the hashed names of changed files.
A repeat visit downloads `index.html` alone (4 KB).

`web/server_test.go` tests each header case.
