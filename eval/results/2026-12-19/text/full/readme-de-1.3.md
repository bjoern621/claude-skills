## Schnellstart

So sicherst du einen Ordner deines Webservers, etwa `/var/www/web`, in einen S3-kompatiblen Bucket:

1. Lade die Binärdatei für Linux oder macOS von der Release-Seite herunter.
2. Richte snapsync beim ersten Mal ein:

   ```sh
   snapsync init
   ```

   snapsync fragt nach Bucket, Zugangsschlüssel und Ordner und schreibt die Antworten nach `~/.config/snapsync/config.toml`.
3. Starte eine Sicherung:

   ```sh
   snapsync run
   ```

   snapsync lädt nur die Dateien hoch, die sich seit dem letzten Lauf geändert haben.
4. Um eine Datei im Stand eines früheren Laufs zurückzuholen, gib ihren Pfad und den Zeitpunkt des Laufs an:

   ```sh
   snapsync restore <datei> --at <zeitpunkt>
   ```

### Täglich sichern

Richte einen systemd-Timer oder einen Cron-Eintrag ein, der `snapsync run` einmal am Tag startet:

```
# crontab -e
0 3 * * * snapsync run
```

- snapsync behält standardmäßig 30 tägliche Stände.
- Ältere Stände löscht snapsync beim nächsten Lauf.
