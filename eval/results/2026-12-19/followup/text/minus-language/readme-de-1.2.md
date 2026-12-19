## Schnellstart

`snapsync` sichert einen Ordner eines Webservers in einen S3-kompatiblen Bucket:

1. Lade die Binärdatei für Linux oder macOS von der Release-Seite herunter.
2. Richte snapsync beim ersten Mal ein:

   ```sh
   snapsync init
   ```

   `init` fragt nach dem Bucket (etwa `https://s3.example.com/backups`), dem Zugangsschlüssel und dem Ordner (etwa `/var/www/web`).
   Die Antworten landen in `~/.config/snapsync/config.toml`.
3. Starte eine Sicherung:

   ```sh
   snapsync run
   ```

   Der Lauf lädt die Dateien hoch, die sich seit dem letzten Lauf geändert haben.
   Ungeänderte Dateien überspringt er.
4. Um jeden Tag zu sichern, trage `snapsync run` in einen systemd-Timer oder in die crontab ein, etwa für 3 Uhr nachts:

   ```sh
   # crontab -e
   0 3 * * * snapsync run
   ```

5. Um eine Datei im Stand eines früheren Laufs zurückzuholen, gib die Datei und den Zeitpunkt an:

   ```sh
   snapsync restore /var/www/web/index.html --at <zeitpunkt>
   ```

- snapsync behält 30 tägliche Stände.
  Ältere Stände löscht es beim nächsten Lauf.
