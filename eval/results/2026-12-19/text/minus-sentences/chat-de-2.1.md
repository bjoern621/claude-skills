**137 = 128 + 9, also Signal 9 (SIGKILL).** Der Prozess im Container wurde von außen hart beendet. Er hatte keine Chance, noch etwas zu loggen, deshalb endet das Log mitten im normalen Betrieb. Danach startet Docker ihn wegen der Restart-Policy neu.

Häufigste Ursache: **zu wenig Speicher.** Der Container überschreitet sein Memory-Limit (oder der Host hat keinen RAM mehr), und der Kernel-OOM-Killer beendet den Prozess.

## Ursache finden

**1. Hat der OOM-Killer zugeschlagen?**
```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.State.FinishedAt}}'
```
`true 137` bedeutet: Der Container wurde wegen seines Memory-Limits beendet.

**2. Kernel-Log des Hosts prüfen.** Hier steht der Kill auch dann, wenn `OOMKilled` `false` zeigt, etwa weil dem ganzen Host der RAM ausgeht:
```sh
sudo dmesg -T | grep -iE 'killed process|out of memory|oom'
```
Ein Eintrag wie `Killed process 12345 (node) ... anon-rss:...` zur Uhrzeit von `FinishedAt` bestätigt es.

**3. Speicher live beobachten**, bis zum nächsten Neustart:
```sh
docker stats web
```
Läuft `MEM USAGE` bis an `LIMIT` heran, ist das Limit zu klein oder die App hat ein Speicherleck. Steigt der Wert mit jedem Request weiter, deutet das auf ein Leck hin.

**4. Gesetztes Limit ansehen:**
```sh
docker inspect web --format '{{.HostConfig.Memory}}'
```
`0` heißt: kein Limit, dann ist es der RAM des Hosts (siehe Schritt 2).

## Wenn es kein OOM ist

Seltenere Quellen für SIGKILL:
- **`docker stop` / `docker compose down` mit Timeout:** Ignoriert die App SIGTERM, schickt Docker nach 10 s SIGKILL. Das passiert aber nur bei einem manuellen Stopp, nicht in einer Neustart-Schleife.
- **Ein externer Prozess**, etwa ein Watchdog-Skript, Monitoring oder Orchestrator, der den Container wegen eines fehlschlagenden Healthchecks beendet. `docker events --filter container=web` zeigt, wer wann `kill` oder `die` ausgelöst hat.

## Abhilfe bei OOM

- Limit erhöhen, z. B. in `compose.yaml`: `mem_limit: 1g` (oder `deploy.resources.limits.memory`).
- Bei Runtimes mit eigenem Heap diesen unter das Container-Limit setzen, z. B. Node `--max-old-space-size=768` bei 1 GB Limit, Java `-XX:MaxRAMPercentage=75`. Dann wirft die App selbst einen Fehler mit Stacktrace im Log, statt kommentarlos gekillt zu werden.

Wenn du mir die Ausgabe von Schritt 1 und 2 schickst, sage ich dir, welcher Fall vorliegt.
