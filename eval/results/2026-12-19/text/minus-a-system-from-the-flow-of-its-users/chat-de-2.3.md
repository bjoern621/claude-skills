**137 = 128 + 9**: Der Prozess wurde mit Signal 9 (SIGKILL) beendet. SIGKILL lässt dem Programm keine Zeit für eine letzte Logzeile, deshalb endet das Log mitten im normalen Betrieb.

Häufigste Ursache ist der OOM-Killer: Der Container braucht mehr Speicher als sein Limit (`mem_limit` bzw. `deploy.resources.limits.memory`) oder als der Host frei hat.

## Ursache finden

**1. Hat Docker den OOM-Kill registriert?**
```bash
docker inspect --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}' <container>
```
`true 137 536870912` heißt: wegen Speicher gekillt, Limit 512 MB. `HostConfig.Memory` = 0 bedeutet kein Limit, dann hat der Host selbst keinen Speicher mehr gehabt.

**2. Kernel-Log des Hosts prüfen**
```bash
sudo dmesg -T | grep -iE 'oom|killed process'
```
Dort steht, welcher Prozess mit wie viel Speicher gekillt wurde, auch wenn `OOMKilled` `false` zeigt (z. B. bei Host-weitem OOM).

**3. Speicherverlauf live beobachten**
```bash
docker stats web
```
Steigt `MEM USAGE` bis an `LIMIT` heran und der Container startet neu, ist es bestätigt. Ein stetiger Anstieg pro Request deutet auf ein Speicherleck, ein Sprung bei bestimmten Requests auf einen teuren Endpunkt (großer Upload, große Abfrage).

**4. Wer hat das Signal geschickt, falls kein OOM?**
```bash
docker events --filter container=web --since 1h
```
Zeigt `kill` mit `signal=9` vor `die`, kam der Kill von außen: ein `docker stop`, der nach 10 s Wartezeit auf SIGKILL eskaliert, ein Tool wie autoheal nach fehlgeschlagenem Healthcheck, oder ein Deploy-Skript.

## Abhilfe bei OOM

- Limit in der `compose.yml` anheben, z. B. `mem_limit: 1g`, und `docker compose up -d web`.
- Bei Laufzeiten mit eigenem Heap das Limit der Laufzeit unter das Container-Limit setzen, etwa Node `NODE_OPTIONS=--max-old-space-size=768` bei 1 GB oder Java `-XX:MaxRAMPercentage=75`. Dann wirft die Anwendung einen lesbaren Out-of-Memory-Fehler ins Log, bevor der Kernel hart killt.

Wenn du mir die Ausgabe von Schritt 1 und 2 schickst, kann ich die Ursache eingrenzen.
