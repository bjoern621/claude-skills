**137 = 128 + 9**: Der Prozess im Container wurde mit Signal 9 (SIGKILL) beendet. SIGKILL kann der Prozess weder abfangen noch loggen. Deshalb endet dein Log mitten im normalen Betrieb.

Meist steckt der **OOM-Killer** dahinter: Der Container überschreitet sein Speicherlimit, der Kernel beendet ihn, und die Restart-Policy startet ihn neu.

## Ursache finden

**1. Hat der OOM-Killer zugeschlagen?**

```bash
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}}'
```

`true 137` bestätigt den Speicherverdacht. Mit Compose kann der Containername anders lauten, `docker ps` zeigt ihn.

**2. Was meldet der Kernel?**

```bash
sudo dmesg -T | grep -i -E 'killed process|out of memory'
```

Eine Zeile wie `Memory cgroup out of memory: Killed process 12345 (node)` nennt den beendeten Prozess. Trifft es den Host als Ganzes (kein Limit am Container, aber der Rechner ist voll), steht hier ebenfalls ein Eintrag, und `OOMKilled` kann trotzdem `false` zeigen.

**3. Wie viel Speicher braucht `web` und wie viel darf er?**

```bash
docker stats web
```

Die Spalte `MEM USAGE / LIMIT` zeigt beides. Steigt der Wert bis kurz vor den Neustart stetig an, hat die Anwendung ein Speicherleck oder lädt zu viel auf einmal. Springt er bei einem bestimmten Request nach oben, hilft dir die letzte Logzeile als Hinweis auf diesen Request.

**4. Wo kommt das Limit her?**

In der `docker-compose.yml` unter `deploy.resources.limits.memory` oder `mem_limit`, beim `docker run` über `--memory`.

## Wenn es kein OOM ist

Zeigen Schritt 1 und 2 nichts, hat jemand anderes SIGKILL geschickt:

- `docker stop` oder `docker compose down/up`: Docker sendet zuerst SIGTERM und nach 10 Sekunden SIGKILL. Beendet sich die Anwendung auf SIGTERM nicht, endet sie mit 137. Das passiert etwa, wenn ein Skript als PID 1 das Signal nicht weiterreicht.
- Ein Orchestrator oder Watchdog (Swarm, systemd, ein Deploy-Skript), der den Container wegen eines fehlgeschlagenen Healthchecks beendet. `docker events --filter container=web` zeigt, wer wann `kill` oder `stop` ausgelöst hat.

## Abhilfe bei OOM

- Limit anheben, wenn die Anwendung den Speicher legitim braucht.
- Bei Laufzeiten mit eigener Heap-Grenze diese unter das Containerlimit setzen, etwa `NODE_OPTIONS=--max-old-space-size=...` für Node oder `-Xmx` für Java. Dann wirft die Anwendung einen lesbaren Fehler ins Log, bevor der Kernel sie beendet.

Schick mir die Ausgabe von Schritt 1 und 2, dann grenzen wir es weiter ein.
