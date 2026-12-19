## Schnellstart

`snapsync` sichert einen Ordner deines Webservers, zum Beispiel `/var/www/web`, in einen S3-kompatiblen Bucket wie `https://s3.example.com/backups`.

### 1. Installieren

Lade die Binärdatei für dein System (Linux oder macOS) von der Release-Seite herunter. Mach sie dann ausführbar und lege sie in deinen `PATH`:

```sh
chmod +x snapsync
sudo mv snapsync /usr/local/bin/
```

### 2. Einrichten

```sh
snapsync init
```

`init` fragt nach drei Angaben:

- dem Bucket, z. B. `https://s3.example.com/backups`
- deinem Zugangsschlüssel
- dem Ordner, den du sichern willst, z. B. `/var/www/web`

Die Antworten landen in `~/.config/snapsync/config.toml`.

### 3. Sichern

```sh
snapsync run
```

`run` lädt nur die Dateien hoch, die sich seit dem letzten Lauf geändert haben. Der erste Lauf überträgt daher alles, spätere Läufe nur die Änderungen.

`snapsync` behält standardmäßig 30 tägliche Stände. Ältere Stände löscht es beim nächsten Lauf.

### 4. Wiederherstellen

```sh
snapsync restore <datei> --at <zeitpunkt>
```

Damit holst du eine Datei so zurück, wie sie bei einem früheren Lauf gesichert wurde.

### 5. Täglich automatisch sichern

Lass `snapsync run` einmal am Tag laufen, mit einem systemd-Timer oder einem Cron-Eintrag. Ein Beispiel für Cron, täglich um 3:00 Uhr:

```cron
0 3 * * * /usr/local/bin/snapsync run
```

Cron führt den Befehl unter dem Benutzer aus, dem die Crontab gehört. `snapsync` liest die Konfiguration aus dessen `~/.config/snapsync/config.toml`. Richte den Eintrag deshalb unter dem Benutzer ein, mit dem du `snapsync init` ausgeführt hast.
