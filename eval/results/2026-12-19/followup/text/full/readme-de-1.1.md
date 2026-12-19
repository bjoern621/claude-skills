## Schnellstart

Diese Schritte sichern einen Ordner eines Webservers, etwa `/var/www/web`, in einen S3-kompatiblen Bucket:

1. Lade die Binärdatei für Linux oder macOS von der Release-Seite herunter und lege sie in einen Ordner in deinem `PATH`.
2. Richte snapsync beim ersten Mal ein:

   ```sh
   snapsync init
   ```

   snapsync fragt nach dem Bucket, etwa `https://s3.example.com/backups`, nach dem Zugangsschlüssel und nach dem Ordner.
   Die Antworten landen in `~/.config/snapsync/config.toml`.
3. Starte eine Sicherung:

   ```sh
   snapsync run
   ```

   snapsync lädt die Dateien hoch, die sich seit dem letzten Lauf geändert haben.
4. Um täglich zu sichern, lege einen systemd-Timer oder einen Cron-Eintrag an, etwa für 3 Uhr nachts:

   ```sh
   # crontab -e
   0 3 * * * snapsync run
   ```

- Standardmäßig behält snapsync 30 tägliche Stände.
- Ältere Stände löscht snapsync beim nächsten Lauf.

### Eine Datei zurückholen

Um eine Datei im Stand eines früheren Laufs zurückzuholen, gib die Datei und den Zeitpunkt des Laufs an:

```sh
snapsync restore /var/www/web/index.html --at <zeitpunkt>
```
