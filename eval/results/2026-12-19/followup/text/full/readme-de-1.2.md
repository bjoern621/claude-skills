## Schnellstart

Diese Schritte sichern einen Ordner eines Webservers, etwa `/var/www/web`, in einen S3-kompatiblen Bucket, etwa `https://s3.example.com/backups`:

1. Lade die Binärdatei für Linux oder macOS von der Release-Seite herunter und lege sie in einen Ordner im `PATH`:

   ```sh
   chmod +x snapsync
   sudo mv snapsync /usr/local/bin/
   ```

2. Richte snapsync ein:

   ```sh
   snapsync init
   ```

   `init` fragt nach Bucket, Zugangsschlüssel und Ordner und schreibt die Antworten nach `~/.config/snapsync/config.toml`.

3. Starte eine Sicherung:

   ```sh
   snapsync run
   ```

   Jeder Lauf lädt die Dateien hoch, die sich seit dem letzten Lauf geändert haben.

4. Für eine tägliche Sicherung trägst du `snapsync run` in einen systemd-Timer oder in einen Cron-Eintrag ein, etwa für 3 Uhr nachts:

   ```
   0 3 * * * /usr/local/bin/snapsync run
   ```

### Hole eine Datei aus einem früheren Lauf zurück

Gib die Datei und den Zeitpunkt des Laufs an, dessen Stand du zurückholen willst:

```sh
snapsync restore <datei> --at <zeitpunkt>
```

### Wie lange Stände bleiben

- snapsync behält standardmäßig 30 tägliche Stände.
- Ältere Stände löscht es beim nächsten Lauf.
