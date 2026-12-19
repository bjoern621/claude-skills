**137 = 128 + 9**: Jemand hat dem Hauptprozess im Container das Signal 9 (SIGKILL) geschickt. SIGKILL beendet den Prozess sofort von außen. Die App kommt nicht mehr dazu, etwas zu loggen. Deshalb endet dein Log mitten im normalen Betrieb.

Fast immer schickt der **OOM-Killer des Kernels** dieses Signal: Der Container überschreitet sein Speicherlimit (`mem_limit` / `deploy.resources.limits.memory`) oder der Host hat keinen RAM mehr.

## Ursache finden

**1. Hat der Kernel wegen Speicher gekillt?**
```sh
docker inspect <container> --format '{{.State.OOMKilled}} {{.HostConfig.Memory}}'
```
`true` bestätigt den OOM-Kill. Die zweite Zahl ist das Limit in Bytes, `0` heißt ohne Limit. Dann war der Host voll.

**2. Kernel-Log auf dem Host prüfen:**
```sh
sudo dmesg -T | grep -i -E 'killed process|oom'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```
Dort steht, welcher Prozess wie viel Speicher hatte.

**3. Speicher live beobachten, bis er wieder stirbt:**
```sh
docker stats web
```
Steigt `MEM USAGE` stetig bis zum Limit, hast du ein Leck oder ein zu knappes Limit. Springt er plötzlich hoch, löst vermutlich ein bestimmter Request das aus, etwa ein großer Upload oder eine Abfrage ohne Paginierung.

**4. Wer hat das Signal geschickt?**
```sh
docker events --filter container=web
```
Ein `oom`-Event direkt vor `die` mit `exitCode=137` bestätigt den Speicher. Ein `kill`-Event mit `signal=9` ohne `oom` kam von außen. Mögliche Absender sind ein `docker stop`/`docker kill` (nach 10 s Timeout), ein Skript oder ein Orchestrator.

## Je nach Befund

- **Limit zu knapp:** Limit in der Compose-Datei erhöhen.
- **Leck oder Speicherspitze:** In der App suchen. Bei Node `--max-old-space-size` unter das Container-Limit setzen. Dann bekommst du einen lesbaren Heap-Fehler im Log statt eines stummen Kills. Bei der JVM erfüllt `-XX:MaxRAMPercentage=75` diesen Zweck.
- **Host voll:** `free -h` prüfen und die anderen Container mit `docker stats` vergleichen.

Wenn du mir die Ausgabe von Schritt 1 und 2 schickst, kann ich das eingrenzen.
