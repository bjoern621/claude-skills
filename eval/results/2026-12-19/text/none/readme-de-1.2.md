## Schnellstart

`snapsync` sichert einen Ordner deines Webservers, zum Beispiel `/var/www/web`, in einen S3-kompatiblen Bucket wie `https://s3.example.com/backups`.

### 1. Installieren

Lade die Binärdatei für Linux oder macOS von der Release-Seite herunter, mache sie ausführbar und lege sie in deinen `PATH`:

```sh
chmod +x snapsync
sudo mv snapsync /usr/local/bin/
```

### 2. Einrichten

```sh
snapsync init
```

`snapsync init` fragt nach dem Bucket, deinem Zugangsschlüssel und dem Ordner, den du sichern willst. Die Antworten speichert es in `~/.config/snapsync/config.toml`.

### 3. Sichern

```sh
snapsync run
```

Beim ersten Lauf lädt `snapsync` den ganzen Ordner hoch. Danach überträgt es nur die Dateien, die sich seit dem letzten Lauf geändert haben.

`snapsync` behält standardmäßig 30 tägliche Stände. Ältere Stände löscht es beim nächsten Lauf.

### 4. Wiederherstellen

```sh
snapsync restore <datei> --at <zeitpunkt>
```

Damit holst du eine Datei so zurück, wie sie bei einem früheren Lauf war.

### 5. Täglich automatisch sichern

Lass `snapsync run` einmal am Tag laufen, mit einem systemd-Timer oder einem Cron-Eintrag. Mit Cron, zum Beispiel jede Nacht um 3 Uhr:

```cron
0 3 * * * /usr/local/bin/snapsync run
```

Lege den Eintrag für denselben Benutzer an, der `snapsync init` ausgeführt hat. Sonst findet `snapsync` die Konfiguration in `~/.config/snapsync/config.toml` nicht.
