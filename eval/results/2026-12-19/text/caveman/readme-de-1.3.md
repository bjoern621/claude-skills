## Schnellstart

So sicherst du einen Ordner deines Webservers, etwa `/var/www/web`, in einen S3-kompatiblen Bucket wie `https://s3.example.com/backups`:

1. Lade die Binärdatei für Linux oder macOS von der Release-Seite herunter.
   Lege sie in einen Ordner, der in deinem `PATH` liegt.
2. Richte snapsync ein:

   ```sh
   snapsync init
   ```

   snapsync fragt nach Bucket, Zugangsschlüssel und Ordner.
   Die Antworten landen in `~/.config/snapsync/config.toml`.
3. Starte die erste Sicherung:

   ```sh
   snapsync run
   ```

4. Um täglich zu sichern, lass `snapsync run` von einem systemd-Timer oder einem Cron-Eintrag starten.

### Eine Datei zurückholen

Um eine Datei im Stand eines früheren Laufs zurückzuholen, gib die Datei und den Zeitpunkt dieses Laufs an:

```sh
snapsync restore <datei> --at <zeitpunkt>
```

### Was ein Lauf sichert

- Jeder Lauf lädt nur die Dateien hoch, die sich seit dem letzten Lauf geändert haben.
- snapsync behält standardmäßig 30 tägliche Stände.
- Ältere Stände löscht snapsync beim nächsten Lauf.
