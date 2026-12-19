## Schnellstart

So sicherst du einen Ordner deines Webservers, etwa `/var/www/web`, in einen S3-kompatiblen Bucket:

1. Lade die Binärdatei für Linux oder macOS von der [Release-Seite](../../releases) herunter und lege sie in einen Ordner deines `PATH`.
2. Richte snapsync ein:

   ```sh
   snapsync init
   ```

   snapsync fragt nach Bucket, Zugangsschlüssel und Ordner und schreibt die Antworten nach `~/.config/snapsync/config.toml`.
3. Starte eine Sicherung:

   ```sh
   snapsync run
   ```

   snapsync lädt die Dateien hoch, die sich seit dem letzten Lauf geändert haben.
4. Um täglich zu sichern, starte `snapsync run` über einen systemd-Timer oder einen Cron-Eintrag:

   ```sh
   # crontab -e
   0 3 * * * snapsync run
   ```

5. Um eine Datei im Stand eines früheren Laufs zurückzuholen, führe aus:

   ```sh
   snapsync restore <datei> --at <zeitpunkt>
   ```

### Aufbewahrung

- snapsync behält 30 tägliche Stände (Standard).
- Ältere Stände löscht es beim nächsten Lauf.
