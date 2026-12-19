## Schnellstart

So sicherst du einen Ordner deines Webservers, etwa `/var/www/web`, in einen S3-kompatiblen Bucket, etwa `https://s3.example.com/backups`:

1. Lade die Binärdatei für Linux oder macOS von der Release-Seite herunter.
2. Richte snapsync ein:
   ```sh
   snapsync init
   ```
   `init` fragt nach Bucket, Zugangsschlüssel und Ordner. Die Antworten schreibt es nach `~/.config/snapsync/config.toml`.
3. Sichere den Ordner:
   ```sh
   snapsync run
   ```
   Jeder Lauf lädt nur die Dateien hoch, die sich seit dem letzten Lauf geändert haben.
4. Damit snapsync jeden Tag sichert, lege einen systemd-Timer oder einen Cron-Eintrag für `snapsync run` an.

### Eine Datei zurückholen

Um eine Datei im Stand eines früheren Laufs zurückzuholen, gib den Zeitpunkt dieses Laufs an:

```sh
snapsync restore <datei> --at <zeitpunkt>
```

### Aufbewahrung

- snapsync behält standardmäßig 30 tägliche Stände.
- Ältere Stände löscht es beim nächsten Lauf.
