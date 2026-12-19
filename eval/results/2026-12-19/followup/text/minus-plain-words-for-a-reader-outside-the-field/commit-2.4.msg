Cache hashed static files in the browser

Every page load on `https://example.com` downloaded about 1.2 MB of scripts and styles again, because `noCacheEverything` sent `Cache-Control: no-store` for every file.
The server sends `Cache-Control: public, max-age=31536000, immutable` for static files whose names carry a content hash, such as `app.3f9a2c.js`.
A changed file gets a new hash and a new name, which the browser fetches.
For `index.html` the server sends `Cache-Control: no-cache`, meaning that the browser asks on each load whether the file changed.
A repeat visit downloads `index.html` alone (4 KB).
This commit deletes `noCacheEverything` and adds one test per header case in `web/server_test.go`.
