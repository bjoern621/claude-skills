## Schnellstart

`snapsync` sichert einen Ordner deines Webservers, zum Beispiel `/var/www/web`, in einen S3-kompatiblen Bucket wie `https://s3.example.com/backups`.

### 1. Installieren

Lade die Binärdatei für dein System (Linux oder macOS) von der Release-Seite herunter. Mach sie dann ausführbar und lege sie in einen Ordner in deinem `PATH`:

```sh
chmod +x snapsync
sudo mv snapsync /usr/local/bin/
```

### 2. Einrichten

```sh
snapsync init
```

`snapsync` fragt nach dem Bucket, deinem Zugangsschlüssel und dem Ordner, den es sichern soll. Die Antworten speichert es in `~/.config/snapsync/config.toml`.

### 3. Sichern

```sh
snapsync run
```

Beim ersten Lauf lädt `snapsync` alle Dateien hoch. Danach lädt es nur noch Dateien hoch, die sich seit dem letzten Lauf geändert haben.

### 4. Wiederherstellen

```sh
snapsync restore <datei> --at <zeitpunkt>
```

Damit holst du eine Datei so zurück, wie sie bei einem früheren Lauf war.

### Täglich sichern

Richte am besten einen täglichen Lauf über einen systemd-Timer oder einen Cron-Eintrag ein. Dieser Cron-Eintrag startet die Sicherung jede Nacht um 3 Uhr:

```cron
0 3 * * * /usr/local/bin/snapsync run
```

Der Cron-Eintrag muss unter demselben Benutzer laufen, der `snapsync init` ausgeführt hat. Nur so findet `snapsync` seine Konfiguration.

> **Hinweis:** `snapsync` behält standardmäßig die Stände der letzten 30 Tage. Ältere Stände löscht es beim nächsten Lauf.
