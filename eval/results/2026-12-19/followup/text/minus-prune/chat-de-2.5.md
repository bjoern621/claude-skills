**137 = 128 + 9**: Der Prozess wurde mit **SIGKILL** beendet. SIGKILL lässt sich nicht abfangen, darum endet das Log mitten im normalen Betrieb ohne Fehlermeldung.

Häufigste Ursache: der **OOM-Killer**, weil der Container sein Speicherlimit überschreitet. Seltener schickt jemand von außen ein `kill -9`, oder `docker stop` bzw. ein Orchestrator tötet den Container nach Ablauf der Wartezeit.

## Ursache eingrenzen

**1. OOM-Flag prüfen**
```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}'
```
`true` bestätigt OOM. Der letzte Wert zeigt das Limit in Bytes, `0` bedeutet kein Limit.

Bei Compose heißt der Container oft anders: `docker compose ps` zeigt den echten Namen.

**2. Kernel-Log ansehen**
```sh
sudo dmesg -T | grep -iE 'killed process|out of memory|oom'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```
Hier erscheint der OOM-Killer auch dann, wenn der **Host** selbst knapp war und `OOMKilled` deshalb `false` zeigt.

**3. Docker-Events mitlaufen lassen**
```sh
docker events --filter container=web
```
Bei einem Neustart erscheint ein `oom`-Event vor `die`, wenn der Speicher die Ursache war. Steht vor `die` ein `kill`-Event, kam der Abbruch von außen.

**4. Speicherverlauf beobachten**
```sh
docker stats web
```
Steigt `MEM USAGE` bis an `LIMIT` und fällt dann auf null, ist das Bild klar.

## Je nach Befund

- **OOM durch Limit**: Limit in `docker-compose.yml` anheben (`mem_limit` bzw. `deploy.resources.limits.memory`) oder den Speicherverbrauch der App senken. Bei JVM, Node oder Python-Workern lohnt ein Blick auf Heap-Einstellungen (`-Xmx`, `--max-old-space-size`) und die Anzahl der Worker-Prozesse.
- **OOM ohne Limit**: Der Host hat zu wenig RAM. Andere Dienste prüfen oder Swap und RAM aufstocken.
- **Kein OOM**: Nach externen Tätern suchen, etwa Healthcheck-Skripte, Watchdogs oder Orchestrator-Logs von Kubernetes, Nomad oder Swarm.

Wenn du die Ausgabe von Schritt 1 und 2 schickst, kann ich die Ursache genauer eingrenzen.
