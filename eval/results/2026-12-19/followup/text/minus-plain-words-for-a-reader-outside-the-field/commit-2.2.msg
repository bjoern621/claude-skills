Cache hashed static files and revalidate index.html

Every page load at https://example.com downloaded about 1.2 MB of scripts and styles again, since `noCacheEverything` sent `no-store` for every file.
Static files with a content hash in their name (`app.3f9a2c.js`) get `Cache-Control: public, max-age=31536000, immutable`.
With `Cache-Control: no-cache` on `index.html`, the browser asks the server on each load whether it changed.
A repeat visit downloads `index.html` alone (4 KB).
The change deletes `noCacheEverything` and adds one test per header case to `web/server_test.go`.
