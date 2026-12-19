kind: readme-de

Schreibe den README-Abschnitt "Schnellstart" für `snapsync`, ein kleines Kommandozeilenwerkzeug. Schreibe auf Deutsch.

Fakten zum Werkzeug:
- Es sichert einen Ordner eines Webservers, etwa `/var/www/web`, in einen S3-kompatiblen Bucket, etwa `https://s3.example.com/backups`.
- Installation: eine einzelne Binärdatei von der Release-Seite, für Linux und macOS.
- Erster Lauf: `snapsync init` fragt nach Bucket, Zugangsschlüssel und Ordner und schreibt `~/.config/snapsync/config.toml`.
- `snapsync run` lädt nur Dateien hoch, die sich seit dem letzten Lauf geändert haben.
- `snapsync restore <datei> --at <zeitpunkt>` holt eine Datei im Stand eines früheren Laufs zurück.
- Es behält standardmäßig 30 tägliche Stände. Ältere löscht es beim nächsten Lauf.
- Für einen täglichen Lauf empfiehlt sich ein systemd-Timer oder ein Cron-Eintrag.

Antworte nur mit dem Markdown-Abschnitt.
