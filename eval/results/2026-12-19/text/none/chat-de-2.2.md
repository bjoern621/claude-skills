## Was bedeutet 137?

Exit-Codes über 128 bedeuten „durch ein Signal beendet“: **137 = 128 + 9**, also **SIGKILL**. Der Prozess wurde von außen hart beendet. Er konnte nichts mehr loggen, deshalb ist die letzte Logzeile ein normaler Request.

Häufigste Ursachen, nach Wahrscheinlichkeit:

1. **OOM-Kill**: Der Container hat sein Memory-Limit (oder den Host-RAM) überschritten, und der Kernel hat ihn beendet.
2. **`docker stop` / Neustart durch einen Orchestrator**: Der Prozess reagiert nicht auf SIGTERM, und nach dem Timeout (Standard 10 s) folgt SIGKILL. Das passiert z. B. bei fehlgeschlagenen Healthchecks in Swarm oder Kubernetes oder durch Autoheal-Container.
3. **Manuelles oder externes `kill -9`**: selten.

## Ursache eingrenzen

**1. Hat Docker einen OOM-Kill registriert?**
```bash
docker inspect --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.RestartCount}}' <container>
```
`true` heißt eindeutig Speicherproblem. Bei `false` ist OOM aber noch nicht ausgeschlossen, siehe Schritt 2.

**2. Kernel-Log prüfen (die verlässlichste Quelle):**
```bash
sudo dmesg -T | grep -iE 'oom|killed process'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```
Zeilen wie `Memory cgroup out of memory: Killed process 1234 (node)` bestätigen einen OOM-Kill. Steht dort `Out of memory` ohne „cgroup“, war der ganze Host voll und nicht nur das Container-Limit erreicht.

**3. Speicherverbrauch live beobachten:**
```bash
docker stats <container>
```
Achte darauf, ob `MEM USAGE` kurz vor dem Neustart an `LIMIT` heranläuft. Steigt der Wert langsam und stetig, deutet das auf ein Leak hin. Springt er plötzlich, hat vermutlich ein bestimmter Request oder Job den Speicher hochgetrieben.

**4. Wer hat den Container beendet?**
```bash
docker events --filter container=<container>
```
Hier siehst du die Abfolge: `oom` → `die` spricht für den Kernel, `kill`/`stop` → `die` für einen expliziten Stop durch Docker, Compose, Swarm oder einen Healthcheck-Mechanismus.

**5. Konfiguriertes Limit prüfen:**
```bash
docker inspect --format '{{.HostConfig.Memory}}' <container>   # 0 = kein Limit
```
In Compose steht das Limit unter `mem_limit:` oder `deploy.resources.limits.memory:`.

## Typische Lösungen bei OOM

- **Limit erhöhen**, wenn der Dienst schlicht mehr braucht.
- **Runtime an das Limit anpassen.** Viele Runtimes orientieren sich am Host-RAM statt am Container-Limit:
  - Node: `--max-old-space-size=<MB>` (ca. 75 % des Limits)
  - JVM: `-XX:MaxRAMPercentage=75`
  - Gunicorn/uWSGI/PHP-FPM: Anzahl der Worker bzw. `pm.max_children` reduzieren, denn jeder Worker braucht eigenen Speicher.
- **Leak suchen**, falls der Verbrauch stetig wächst, z. B. mit einem Heap-Dump oder Profiler.

Wenn du die Ausgabe von Schritt 1 und 2 (und ggf. deinen Compose-Ausschnitt für `web`) postest, kann ich dir genauer sagen, woran es liegt.
