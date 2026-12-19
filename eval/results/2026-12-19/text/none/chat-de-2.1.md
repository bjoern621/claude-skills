**Exit-Code 137 = 128 + 9**: Der Prozess wurde mit **SIGKILL** beendet. SIGKILL kann nicht abgefangen werden, die Anwendung kann also nichts mehr loggen. Deshalb endet dein Log mitten im normalen Betrieb.

## Typische Ursachen

1. **OOM-Kill (häufigste Ursache):** Der Container überschreitet sein Memory-Limit (`mem_limit` bzw. `deploy.resources.limits.memory`), oder dem Host geht der Speicher aus.
2. **Externer Kill:** z. B. `docker stop`/`docker kill`, Swarm oder Compose ersetzt den Container, ein Tool wie `autoheal` reagiert auf einen fehlschlagenden Healthcheck, oder ein Orchestrator/Skript greift ein.
3. **Stop-Timeout:** Der Prozess reagiert nicht auf SIGTERM, z. B. weil er als PID 1 kein Signal-Handling hat. Nach 10 s folgt SIGKILL. Das tritt aber nur auf, wenn jemand den Container aktiv stoppt.

## Diagnose

**1. OOM-Flag prüfen:**
```bash
docker inspect <container> --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.State.Error}}'
```
`true` bedeutet, dass das Memory-Limit des Containers zugeschlagen hat.
Achtung: Bei cgroup v2 steht hier manchmal `false`, obwohl es ein OOM war. Prüfe daher auch Schritt 2.

**2. Kernel-Log des Hosts:**
```bash
sudo dmesg -T | grep -iE 'oom|killed process'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```
Ein Eintrag wie `Memory cgroup out of memory: Killed process … (node/python/java)` ist der eindeutige Beweis.

**3. Docker-Events beobachten:** Zeigt, wer oder was den Container killt.
```bash
docker events --filter container=<container> --since 30m
```
- Erscheint `oom` direkt vor `die`, war es Speicher.
- Erscheint `kill` mit `signal=9` ohne `oom`, kam der Kill von außen (Healthcheck-Tool, Skript, Orchestrator).

**4. Speicherverbrauch live ansehen:**
```bash
docker stats <container>
```
Steigt `MEM USAGE` bis zum `LIMIT` an und stürzt der Container dann ab, liegt ein Speicherproblem vor.

**5. Konfiguration prüfen:**
```bash
docker inspect <container> --format '{{.HostConfig.Memory}}'   # 0 = kein Limit
free -h                                                          # Host-Speicher
```
Schau auch in `docker-compose.yml` nach `mem_limit`, `deploy.resources` und `healthcheck`.

## Wenn es OOM ist

- **Limit zu knapp:** Erhöhe `mem_limit` testweise und beobachte, ob die Neustarts aufhören.
- **Laufzeit kennt das Limit nicht:**
  - Node: `NODE_OPTIONS=--max-old-space-size=…`
  - Java: `-XX:MaxRAMPercentage=75`
  - Bei Python/Gunicorn: weniger Worker konfigurieren.
- **Speicher wächst stetig (Memory Leak):** Hier hilft ein Profiling der Anwendung. Bei Gunicorn kannst du als Workaround `--max-requests` setzen, damit Worker regelmäßig neu starten.

Wenn du mir die Ausgabe von `docker inspect … State`, `dmesg` und `docker events` schickst, kann ich die Ursache eingrenzen.
