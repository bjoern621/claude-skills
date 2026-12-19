**Exit-Code 137 = 128 + 9**: Der Prozess wurde mit **SIGKILL** (Signal 9) beendet. SIGKILL kann der Prozess weder abfangen noch protokollieren. Deshalb ist die letzte Logzeile ein ganz normaler Request.

## Häufigste Ursachen

1. **OOM-Kill** (mit Abstand am häufigsten): Der Container überschreitet sein Memory-Limit (`mem_limit`, `deploy.resources.limits.memory`), oder der Host hat insgesamt keinen RAM mehr.
2. **Healthcheck schlägt fehl** und ein Orchestrator (Swarm, autoheal o. ä.) killt den Container.
3. **`docker stop` / `docker kill`** von außen, z. B. ein Stop-Timeout, nach dem Docker mit SIGKILL nachlegt.

## Diagnose Schritt für Schritt

**1. Prüfen, ob Docker einen OOM-Kill gemeldet hat**
```bash
docker inspect <container> --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.RestartCount}}'
```
Steht dort `true`, ist die Ursache klar.

Hinweis: Bei cgroup v2 zeigt `OOMKilled` manchmal `false`, obwohl es ein OOM war. Dann helfen die folgenden Schritte.

**2. Kernel-Log des Hosts durchsuchen**
```bash
sudo dmesg -T | grep -iE 'killed process|out of memory|oom'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```
Taucht dort euer Prozess auf (z. B. `node`, `python`, `java`, `gunicorn`), war es der OOM-Killer.

**3. Docker-Events beobachten**
```bash
docker events --filter container=<container> --since 30m
```
Ein `oom`-Event direkt vor `die` bestätigt den OOM. Ein `kill`-Event ohne OOM deutet auf einen externen Kill (Healthcheck/Orchestrator).

**4. Speicherverbrauch live beobachten**
```bash
docker stats <container>
```
Steigt `MEM USAGE` stetig bis zum `LIMIT` an und dann folgt der Restart, ist das ein klares Bild. Ein langsamer, stetiger Anstieg spricht für ein Memory-Leak, ein Sprung für einzelne teure Requests.

**5. Konfiguriertes Limit und Healthcheck prüfen**
```bash
docker inspect <container> --format '{{.HostConfig.Memory}}'   # 0 = kein Limit
docker inspect <container> --format '{{json .State.Health}}' | jq
```
Und in der `docker-compose.yml` beim Dienst `web` auf `mem_limit`, `deploy.resources` und `healthcheck` achten.

**6. Falls kein Limit gesetzt ist:** Dann hat der Host selbst keinen Speicher mehr. Prüft das mit `free -h` und schaut, was sonst noch RAM belegt.

## Typische Lösungen

- **Limit zu knapp:** Erhöhen, z. B. `mem_limit: 1g`.
- **Runtime kennt das Limit nicht:**
  - Node: `NODE_OPTIONS=--max-old-space-size=…` passend unter das Container-Limit setzen.
  - Java: `-XX:MaxRAMPercentage=75`.
  - Gunicorn/Uvicorn: weniger Worker, `--max-requests` gegen schleichende Leaks.
- **Memory-Leak:** Mit Profiling eingrenzen (Heap-Snapshots, `tracemalloc` usw.).
- **Healthcheck zu streng:** `timeout`, `retries` und `start_period` erhöhen.

Wenn du mir die Ausgabe von Schritt 1 und 2 sowie den `web`-Abschnitt deiner Compose-Datei zeigst, kann ich die Ursache konkret eingrenzen.
