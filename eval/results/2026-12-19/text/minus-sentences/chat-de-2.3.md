**137 heißt: der Prozess wurde mit `SIGKILL` beendet** (128 + Signal 9). Er hat sich nicht selbst beendet, sondern wurde von außen getötet. Deshalb steht im Log nichts: Ein `SIGKILL` lässt sich nicht abfangen, also kann die App weder einen Fehler noch eine letzte Zeile schreiben. Ihr Log endet einfach mitten im normalen Betrieb.

Fast immer steckt der **OOM-Killer** dahinter. Der Container braucht mehr Speicher als sein Limit (`mem_limit` / `deploy.resources.limits.memory`) oder als der Host frei hat, und der Kernel tötet ihn. Danach startet Docker ihn wegen der Restart-Policy neu, und das Spiel beginnt von vorn.

## Ursache finden

**1. Hat Docker einen OOM-Kill registriert?**
```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}'
```
`true 137 …` bestätigt den OOM-Kill. Der dritte Wert ist das Speicherlimit in Bytes (`0` = kein Limit).

Den Container-Namen sehen Sie in `docker ps`. Bei Compose heißt er oft `projekt-web-1`.

**2. Was sagt der Kernel?**
```sh
sudo dmesg -T | grep -iE 'killed process|out of memory'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```
Eine Zeile wie `Memory cgroup out of memory: Killed process 12345 (node)` nennt den getöteten Prozess und seinen Speicherverbrauch. Steht dort `Out of memory` ohne „cgroup“, war der ganze Host voll und nicht nur das Container-Limit erreicht.

**3. Den Speicher beim Wachsen beobachten:**
```sh
docker stats web
```
Läuft `MEM USAGE` bis an `LIMIT` heran und dann startet der Container neu, ist die Sache klar.

**4. Wenn es kein OOM war:** Dann hat jemand anderes das Signal geschickt. Das zeigt sich hier:
```sh
docker events --filter container=web
```
Ein `kill` mit `signal=9` vor dem `die` deutet auf einen externen Auslöser hin, etwa ein Skript, `docker kill` oder `docker stop` nach abgelaufenem Timeout.

## Abhilfe bei OOM

- **Kurzfristig:** das Limit in der `docker-compose.yml` anheben und mit `docker compose up -d` neu starten.
- **Eigentliche Ursache:** Wächst der Speicher stetig bis zum Kill, ist das meist ein Leak in der App. Steigt er sprunghaft bei bestimmten Requests, erzeugt ein einzelner Request zu viel Speicher, z. B. ein großer Upload oder eine Abfrage ohne Limit.
- **Laufzeit-Limits beachten:** Die JVM oder Node kennen das Container-Limit nicht immer und planen mit mehr Speicher. Dann hilft z. B. `-XX:MaxRAMPercentage=75` bzw. `NODE_OPTIONS=--max-old-space-size=…` unterhalb des Container-Limits.

Wenn Sie mir die Ausgabe von Schritt 1 und 2 schicken, kann ich die Ursache eingrenzen.
