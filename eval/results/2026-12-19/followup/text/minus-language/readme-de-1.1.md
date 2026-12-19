## Schnellstart

`snapsync` sichert einen Ordner deines Webservers in einen S3-kompatiblen Bucket:

1. Lade die Binärdatei für Linux oder macOS von der Release-Seite herunter.
   Lege sie in einen Ordner in deinem `PATH`:

   ```sh
   chmod +x snapsync
   sudo mv snapsync /usr/local/bin/
   ```

2. Richte die Sicherung ein:

   ```sh
   snapsync init
   ```

   `snapsync` fragt nach dem Bucket (etwa `https://s3.example.com/backups`), dem Zugangsschlüssel und dem Ordner (etwa `/var/www/web`).
   Die Antworten landen in `~/.config/snapsync/config.toml`.

3. Starte eine Sicherung:

   ```sh
   snapsync run
   ```

   `snapsync` lädt die Dateien hoch, die sich seit dem letzten Lauf geändert haben.

4. Für eine tägliche Sicherung trägst du `snapsync run` in einen systemd-Timer oder in die Crontab ein, etwa für jeden Tag um 3 Uhr:

   ```sh
   # crontab -e
   0 3 * * * /usr/local/bin/snapsync run
   ```

## Eine Datei zurückholen

Hol eine Datei im Stand eines früheren Laufs zurück:

```sh
snapsync restore <datei> --at <zeitpunkt>
```

- `snapsync` behält standardmäßig 30 tägliche Stände.
- Ältere Stände löscht es beim nächsten Lauf.
