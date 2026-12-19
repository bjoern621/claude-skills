**137 = 128 + 9**: Der Prozess im Container wurde mit Signal 9 (SIGKILL) beendet. SIGKILL lässt sich nicht abfangen, deshalb schreibt deine App nichts mehr ins Log: Der Prozess verschwindet einfach nach dem letzten normalen Request.

Häufigste Ursache: Der Kernel hat den Prozess wegen Speichermangel gekillt (OOM-Killer). Seltener schickt jemand von außen ein `docker kill` oder ein `docker stop`, das nach Ablauf der Wartezeit (Standard 10 s) mit SIGKILL nachhilft.

## Ursache finden

**1. Hat Docker einen OOM-Kill registriert?**

```sh
docker inspect --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}' <container>
```

- `true 137 …`: Der Container hat sein Speicherlimit gesprengt.
- Die dritte Zahl ist das Limit in Bytes (`0` = kein Limit gesetzt).

Bei Compose heißt der Container meist `<projekt>-web-1`, `docker compose ps` zeigt den Namen.

**2. Was sagt der Kernel?**

```sh
sudo dmesg -T | grep -iE 'killed process|out of memory|oom'
# oder
sudo journalctl -k | grep -i oom
```

Eine Zeile wie `Memory cgroup out of memory: Killed process 12345 (node)` bestätigt den OOM-Kill und nennt den Prozess.

Steht hier `Out of memory` **ohne** "Memory cgroup", war der ganze Host voll. Dann hilft ein höheres Container-Limit nichts.

**3. Speicherverbrauch live beobachten**

```sh
docker stats <container>
```

Wenn `MEM USAGE` bis an `LIMIT` steigt und der Container dann neu startet, hast du den Beweis.

**4. Kein OOM gefunden?**

Dann kam das Signal von außen:

```sh
docker events --filter container=<container>
```

Lass das laufen, bis der nächste Neustart passiert. Ein `kill`-Event mit `signal=9` vor dem `die` zeigt einen externen Kill (Skript, Orchestrierung, Watchdog).

## Wenn es OOM ist

- **Limit anheben**, in `docker-compose.yml` unter `web`:
  ```yaml
  deploy:
    resources:
      limits:
        memory: 1g
  ```
  Bei älteren Compose-Dateien steht dafür `mem_limit: 1g`.
- **Laufzeit an das Limit anpassen**: Node und die JVM richten ihre Heap-Größe teils nicht nach dem Container-Limit. Für Node hilft `NODE_OPTIONS=--max-old-space-size=768` (etwas unter dem Limit), für Java `-XX:MaxRAMPercentage=75`.
- **Speicherleck suchen**: Steigt `docker stats` stetig mit jedem Request, ohne wieder zu fallen, hält die App Daten fest, und ein höheres Limit verschiebt den Absturz nur nach hinten.

Wenn du mir die Ausgabe von Schritt 1 und 2 schickst, kann ich dir sagen, welcher Fall vorliegt.
