**137 = 128 + 9**: Der Prozess im Container wurde mit Signal 9 (SIGKILL) beendet. SIGKILL kann der Prozess weder abfangen noch loggen. Deshalb endet das Log mitten im normalen Betrieb.

Fast immer steckt der **OOM-Killer** dahinter: Der Container überschreitet sein Speicherlimit (oder der Host hat keinen RAM mehr), und der Kernel beendet den Prozess.

## Ursache finden

**1. Hat Docker einen OOM-Kill registriert?**

```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}'
```

- `true 137 536870912`: OOM-Kill am Containerlimit (hier 512 MB).
- `false 137 0`: kein Limit gesetzt. Dann hat eher der Host-OOM-Killer zugeschlagen oder ein anderer Prozess das Signal geschickt (weiter mit Schritt 2 und 3).

Bei Compose heißt der Container oft `projekt-web-1`. Den Namen liefert `docker compose ps`.

**2. Kernel-Log des Hosts prüfen**

```sh
sudo dmesg -T | grep -iE 'killed process|out of memory|oom'
```

Eine Zeile wie `Memory cgroup out of memory: Killed process 12345 (node)` bestätigt den OOM-Kill und nennt den Prozess.

**3. Live zusehen, wie der Speicher wächst**

```sh
docker stats web
```

Steigt `MEM USAGE` bis an `LIMIT` und der Container startet dann neu, ist der Fall klar. Wächst der Speicher mit jedem Request und fällt nie zurück, hat die Anwendung vermutlich ein Speicherleck.

**4. Wer sonst SIGKILL schickt**

```sh
docker events --filter container=web
```

Zeigt `kill` mit `signal=9` direkt nach einem `stop`, hat jemand `docker stop` oder `docker compose down` ausgeführt und der Prozess hat SIGTERM nicht innerhalb der 10 Sekunden Wartezeit beendet. Ein `oom`-Event bestätigt dagegen Schritt 1.

## Abhilfe bei OOM

- **Limit anheben**, falls die Anwendung den Speicher regulär braucht. In `compose.yaml`:
  ```yaml
  services:
    web:
      deploy:
        resources:
          limits:
            memory: 1g
  ```
- **Laufzeit an das Limit anpassen**, wenn eine Runtime ihren Heap selbst bemisst. Node zum Beispiel mit `NODE_OPTIONS=--max-old-space-size=768` bei 1 GB Limit, Java mit `-XX:MaxRAMPercentage=75`. Sonst wächst der Heap über das Containerlimit hinaus.
- **Leck suchen**, wenn der Speicher auch bei gleichbleibender Last stetig steigt.

Wenn du die Ausgabe von Schritt 1 und 2 schickst, kann ich die Ursache eingrenzen.
