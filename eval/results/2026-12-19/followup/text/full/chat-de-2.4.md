**137 = 128 + 9**: Der Prozess im Container wurde mit Signal 9 (SIGKILL) beendet. SIGKILL lässt sich nicht abfangen, der Prozess kann nichts mehr ins Log schreiben. Deshalb endet dein Log mitten im normalen Betrieb.

Häufigste Ursache: **Speicherlimit erreicht**. Der Container überschreitet sein RAM-Limit, der Kernel beendet den Prozess (OOM-Killer), und die Restart-Policy startet ihn wieder.

## Ursache finden

1. **Hat Docker einen OOM-Kill gemeldet?**
   ```sh
   docker inspect --format '{{.State.OOMKilled}} {{.State.ExitCode}}' <container>
   ```
   Den Containernamen zeigt `docker compose ps` (oft `<projekt>-web-1`).
   `true 137` bestätigt den Speicherfall. Das Feld wird aber nicht in jedem Setup zuverlässig gesetzt, deshalb zusätzlich Schritt 2.

2. **Kernel-Log prüfen:**
   ```sh
   sudo dmesg -T | grep -iE 'oom|killed process'
   # oder
   sudo journalctl -k --since "1 hour ago" | grep -i oom
   ```
   Eine Zeile wie `Memory cgroup out of memory: Killed process 12345 (node)` zum Zeitpunkt des Neustarts bestätigt den OOM-Kill.

3. **Welches Limit gilt?**
   ```sh
   docker inspect --format '{{.HostConfig.Memory}}' <container>
   ```
   `0` heißt: kein Container-Limit, dann ist der Host selbst voll gelaufen. Sonst ist das der Wert in Bytes aus `mem_limit` oder `deploy.resources.limits.memory` in deiner `compose.yaml`.

4. **Speicher live beobachten:**
   ```sh
   docker stats <container>
   ```
   Steigt `MEM USAGE` stetig bis zum Limit und fällt dann auf null, hast du ein Leck oder ein zu knappes Limit. Ein plötzlicher Sprung deutet auf einen einzelnen teuren Request hin, etwa einen großen Upload oder eine Abfrage ohne Limit.

## Falls es kein OOM ist

- **`docker stop` / `docker compose down` mit Timeout:** Docker sendet erst SIGTERM und nach 10 s SIGKILL. Reagiert dein Prozess nicht auf SIGTERM (häufig bei einem Shell-Skript als PID 1), endet er mit 137. Das erklärt aber nur manuelle Stopps, keine Neustarts von allein.
- **Ein anderer Prozess oder ein Orchestrator** (z. B. ein Watchdog oder Autoheal-Container) beendet den Container per `kill -9`. Das zeigt `docker events --filter container=<container>`: Dort steht vor dem `die` ein `kill` mit `signal=9`.

## Beheben

- Limit war zu knapp: In der `compose.yaml` `mem_limit` erhöhen, z. B. von `512m` auf `1g`.
- Speicher wächst ohne Ende: Das Limit verschiebt den Absturz nur. Dann das Leck in der Anwendung suchen, z. B. mit einem Heap-Snapshot zum Zeitpunkt kurz vor dem Limit.

Wenn du mir die Ausgabe von Schritt 1 und 2 schickst, kann ich dir sagen, welcher Fall vorliegt.
