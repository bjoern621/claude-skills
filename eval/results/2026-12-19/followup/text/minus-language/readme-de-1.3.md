## Schnellstart

snapsync sichert einen Ordner deines Webservers, etwa `/var/www/web`, in einen S3-kompatiblen Bucket, etwa `https://s3.example.com/backups`:

1. Lade die Binärdatei für Linux oder macOS von der Release-Seite herunter.
2. Richte snapsync beim ersten Lauf ein:
   ```sh
   snapsync init
   ```
   snapsync fragt nach Bucket, Zugangsschlüssel und Ordner und schreibt die Antworten nach `~/.config/snapsync/config.toml`.
3. Starte eine Sicherung:
   ```sh
   snapsync run
   ```
   snapsync lädt die Dateien hoch, die sich seit dem letzten Lauf geändert haben.
4. Für eine tägliche Sicherung: Starte `snapsync run` über einen systemd-Timer oder einen Cron-Eintrag.

### Eine Datei zurückholen

Hol eine Datei im Stand eines früheren Laufs zurück:

```sh
snapsync restore <datei> --at <zeitpunkt>
```

- snapsync behält standardmäßig 30 tägliche Stände.
- Ältere Stände löscht snapsync beim nächsten Lauf.
