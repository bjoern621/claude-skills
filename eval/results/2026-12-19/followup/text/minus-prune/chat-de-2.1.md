**137 = 128 + 9**: Der Prozess wurde mit `SIGKILL` (Signal 9) beendet. Er stirbt sofort, ohne Chance, noch etwas ins Log zu schreiben. Darum endet dein Log bei einem normalen Request.

Häufigste Ursache: der **OOM-Killer**. Der Container überschreitet sein Speicherlimit (oder der Host hat keinen RAM mehr), und der Kernel beendet den Prozess.

## Ursache finden

**1. OOM direkt abfragen**
```bash
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}'
```
- `true 137 …` heißt: Speicherlimit gerissen.
- `HostConfig.Memory` zeigt das Limit in Bytes (`0` = kein Limit, dann war der Host-RAM voll).

Bei Compose heißt der Container oft `projekt-web-1`; den Namen liefert `docker ps -a`.

**2. Kernel-Log prüfen**
```bash
sudo dmesg -T | grep -iE 'killed process|oom'
# oder
sudo journalctl -k | grep -i oom
```
Eine Zeile wie `Memory cgroup out of memory: Killed process 1234 (node)` bestätigt den OOM-Kill und nennt den Prozess.

**3. Speicherverlauf beobachten**
```bash
docker stats web
```
Steigt `MEM USAGE` stetig bis zum `LIMIT` und fällt dann auf null, hast du ein Leck oder ein zu knappes Limit. Ein Sprung kurz vor dem Kill deutet auf einen einzelnen teuren Request (großer Upload, unbegrenzte DB-Abfrage).

**4. Wer hat das Signal geschickt?**
```bash
docker events --filter container=web --since 30m
```
- `oom` vor `die` → Speicher.
- `kill` mit `signal=9` ohne `oom` → jemand von außen: `docker stop`/`docker compose down` nach dem Timeout (10 s, wenn der Prozess `SIGTERM` ignoriert), ein Orchestrator, ein Deploy-Skript oder ein Watchdog wie `autoheal`.

## Abhilfe je nach Befund

- **Limit zu knapp**: in `compose.yaml` erhöhen (`deploy.resources.limits.memory: 1g` bzw. `mem_limit: 1g`).
- **Runtime kennt das Limit nicht**: Node braucht `--max-old-space-size`, die JVM `-XX:MaxRAMPercentage=75`, sonst wachsen sie über das Container-Limit hinaus.
- **Leck**: Heap-Snapshot oder Profiler auf den Request ansetzen, der kurz vor dem Kill lief.
- **Kill von außen ohne OOM**: dafür sorgen, dass der Prozess `SIGTERM` behandelt (z. B. `init: true` in Compose oder `exec` im Entrypoint, damit dein Prozess PID 1 ist und das Signal bekommt).

Wenn du die Ausgabe von Schritt 1 und 2 schickst, sage ich dir, welcher Fall es ist.
