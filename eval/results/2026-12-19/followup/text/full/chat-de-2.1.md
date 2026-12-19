**137 heißt: Der Prozess wurde mit SIGKILL beendet.** Docker meldet 128 plus Signalnummer, SIGKILL ist Signal 9, also 128 + 9 = 137. SIGKILL lässt sich nicht abfangen: Dein Dienst bekommt keine Gelegenheit, noch etwas ins Log zu schreiben. Deshalb endet das Log mitten im normalen Betrieb.

Fast immer steckt der OOM-Killer dahinter. Der Container braucht mehr Speicher, als sein Limit (oder der Host) hergibt, und der Kernel beendet ihn hart.

## Ursache finden

**1. Hat Docker einen OOM-Kill registriert?**

```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}'
```

- `true 137 …`: Speicherlimit gerissen. Der dritte Wert zeigt das Limit in Bytes, `0` heißt ohne Limit.
- `false 137`: Weiter mit Schritt 2. Auch bei `false` kann es OOM sein, wenn der Host selbst knapp war.

**2. Was sagt der Kernel?**

```sh
sudo dmesg -T | grep -iE 'killed process|oom'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```

Eine Zeile wie `Memory cgroup out of memory: Killed process 12345 (node)` bestätigt den OOM-Kill und nennt den Prozess.

**3. Speicherverlauf live ansehen**

```sh
docker stats web
```

Steigt `MEM USAGE` bis an `LIMIT` und der Container startet dann neu, ist die Sache klar. Steigt der Wert stetig mit jedem Request, hat der Dienst vermutlich ein Speicherleck.

**4. Kein OOM gefunden? Dann hat jemand SIGKILL geschickt.**

- `docker stop` oder ein Deploy-Skript: Der Dienst reagiert nicht innerhalb von 10 Sekunden auf SIGTERM, danach schickt Docker SIGKILL.
- Healthcheck unter Swarm, Kubernetes oder einem Orchestrator: Schlägt der Check fehl, wird der Container beendet. Prüfen mit:
  ```sh
  docker inspect web --format '{{json .State.Health}}'
  ```
- `docker events --filter container=web` zeigt live, wer `kill`, `stop` oder `oom` auslöst.

## Abhilfe bei OOM

- Limit in `docker-compose.yml` anheben:
  ```yaml
  services:
    web:
      deploy:
        resources:
          limits:
            memory: 1g
  ```
- Oder die Laufzeit unter dem Limit halten, etwa bei Node `NODE_OPTIONS=--max-old-space-size=768` bei 1 GB Limit, bei Java `-XX:MaxRAMPercentage=75`. Sonst wächst der Heap bis an die Grenze, und der Kernel beendet den Prozess, bevor die Laufzeit selbst aufräumt.

Wenn du mir die Ausgabe von Schritt 1 und 2 schickst, sage ich dir, welcher Fall bei dir vorliegt.
