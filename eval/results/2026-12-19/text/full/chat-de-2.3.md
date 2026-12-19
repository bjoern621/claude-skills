**137 heißt: Der Prozess bekam `SIGKILL`** (128 + Signal 9). Er wurde von außen hart beendet und konnte nichts mehr loggen. Deshalb endet dein Log mitten im normalen Betrieb.

Meist ist der Out-of-Memory-Killer der Grund: Der Container überschreitet sein Speicherlimit (oder der Host hat keinen RAM mehr), der Kernel beendet den Prozess, und Docker startet ihn wegen der Restart-Policy neu.

## Ursache finden

**1. Hat der OOM-Killer zugeschlagen?**
```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.State.FinishedAt}}'
```
`true 137` bedeutet: Der Container hat sein eigenes Speicherlimit gesprengt.

**2. Kernel-Log zum Zeitpunkt von `FinishedAt`:**
```sh
sudo dmesg -T | grep -iE 'oom|killed process'
# oder
sudo journalctl -k --since "10 min ago" | grep -i oom
```
Steht hier ein Kill, aber `OOMKilled` war `false`, dann war der ganze Host voll und nicht nur das Container-Limit.

**3. Speicherverlauf live beobachten:**
```sh
docker stats web
```
Steigt `MEM USAGE` bis an `LIMIT` und fällt dann auf null, ist der Fall klar.

**4. Welches Limit gilt?**
```sh
docker inspect web --format '{{.HostConfig.Memory}}'
```
`0` heißt kein Limit, dann ist der Host-RAM die Grenze. In Compose steht das Limit unter `mem_limit` oder `deploy.resources.limits.memory`.

## Wenn es kein OOM ist

- **Jemand stoppt den Container:** `docker stop` sendet erst `SIGTERM` und nach 10 Sekunden `SIGKILL`. Beendet deine App sich bei `SIGTERM` nicht rechtzeitig, endet sie mit 137. Das prüfst du mit `docker events --filter container=web`, dort steht, ob ein `kill` oder `stop` von außen kam.
- **Ein Orchestrator oder Watchdog** (z. B. autoheal bei einem fehlschlagenden Healthcheck) beendet ihn. Auch das zeigt sich in `docker events`.

## Abhilfe bei OOM

- Limit erhöhen, falls die App den Speicher wirklich braucht.
- Bei stetig steigendem Speicher: Leak in der App suchen.
- Bei JVM, Node oder Python den Heap unter das Container-Limit setzen, z. B. Node mit `--max-old-space-size=...` oder Java mit `-XX:MaxRAMPercentage=75`.

Wenn du mir die Ausgabe von Schritt 1 und 2 schickst, sage ich dir, welcher Fall vorliegt.
