**137 = 128 + 9: Der Prozess wurde mit `SIGKILL` (Signal 9) beendet.** Er ist nicht selbst abgestürzt, sondern wurde von außen hart abgeschossen. Deshalb steht nichts im Log: Bei `SIGKILL` bekommt die App keine Chance mehr, etwas zu schreiben. Die letzte Zeile ist einfach die letzte, bevor der Prozess weg war.

Häufigste Ursache: **Speicher**. Der Container überschreitet sein Memory-Limit (oder der Host hat keinen RAM mehr), und der Kernel-OOM-Killer beendet ihn. Docker startet ihn dann wegen `restart: always` / `unless-stopped` neu, und das Spiel beginnt von vorn.

## So findest du die Ursache

**1. Hat der OOM-Killer zugeschlagen?**
```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.State.FinishedAt}}'
```
`true 137` heißt: Speicherlimit gerissen. (Den echten Containernamen aus `docker ps` nehmen, bei Compose oft `projekt-web-1`.)

**2. Welches Limit gilt und wie viel braucht er?**
```sh
docker inspect web --format '{{.HostConfig.Memory}}'   # 0 = kein Limit, sonst Bytes
docker stats web                                       # live: MEM USAGE / LIMIT
```
Wenn `MEM USAGE` bis zum Limit klettert und der Container dann neu startet, ist die Sache klar.

**3. Kernel-Log auf dem Host prüfen** (falls `OOMKilled` `false` ist, aber der Host knapp war):
```sh
sudo dmesg -T | grep -i -E 'killed process|out of memory'
```

**4. Wer hat das Signal geschickt?**
```sh
docker events --filter container=web --since 1h
```
Steht dort `oom` vor `die`, war es der Speicher. Steht `kill` mit `signal=9` da, hat jemand oder etwas aktiv gekillt, z. B. ein `docker stop`, das nach 10 Sekunden Wartezeit auf `SIGKILL` eskaliert, oder ein Orchestrator wegen eines fehlgeschlagenen Healthchecks.

## Je nach Befund

- **OOMKilled = true:** Limit in der Compose-Datei erhöhen (`deploy.resources.limits.memory: 1g` bzw. `mem_limit: 1g`) oder in der App das Speicherleck bzw. den Spitzenverbrauch suchen. Bei Node z. B. `--max-old-space-size` unter das Container-Limit setzen, bei der JVM `-XX:MaxRAMPercentage=75`.
- **Host-OOM ohne Container-Limit:** Ein anderer Prozess frisst den RAM, oder der Host ist zu klein. `free -h` und `top` auf dem Host prüfen.
- **`kill` in den Events, kein OOM:** Healthcheck in der Compose-Datei ansehen (`docker inspect web --format '{{json .State.Health}}'`). Möglicherweise braucht die App länger zum Starten als der Check erlaubt.

Wenn du mir die Ausgabe von Schritt 1 und 4 schickst, kann ich dir sagen, welcher Fall es ist.
