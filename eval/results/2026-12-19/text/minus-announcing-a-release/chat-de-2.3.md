**137 = 128 + 9**: Der Prozess im Container wurde mit Signal 9 (SIGKILL) beendet. SIGKILL lässt sich nicht abfangen, deshalb schreibt der Dienst nichts mehr ins Log. Die letzte Zeile ist einfach das Letzte, was er vor dem Kill getan hat.

Meistens war der Speicher voll und der OOM-Killer hat den Prozess beendet. Die Prüfung, Schritt für Schritt:

**1. Hat Docker einen OOM-Kill registriert?**
```sh
docker inspect --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}' <container>
```
Den Containernamen zeigt `docker compose ps` (etwa `projekt-web-1`).
- `true 137 …`: Der Container hat sein Speicherlimit gesprengt.
- `HostConfig.Memory` zeigt das Limit in Bytes, `0` heißt kein Limit.

**2. Hat der Kernel gekillt?** (falls Schritt 1 `false` zeigt, kein Limit gesetzt ist oder der Host selbst knapp war)
```sh
sudo dmesg -T | grep -iE 'oom|killed process'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```
Eine Zeile wie `Out of memory: Killed process 12345 (node)` mit passender Uhrzeit bestätigt es.

**3. Speicher live beobachten** bis zum nächsten Neustart:
```sh
docker stats <container>
```
Steigt `MEM USAGE` bis an `LIMIT` und fällt dann auf null, ist es ein OOM. Ein stetiger Anstieg über Minuten deutet auf ein Speicherleck, ein Sprung bei einem bestimmten Request auf eine teure Anfrage (großer Upload, große Abfrage). Die letzte Logzeile ist dafür ein guter Kandidat.

**Wenn es kein OOM ist:** SIGKILL kommt auch von außen.
- `docker stop` oder ein Deploy schickt nach 10 s Wartezeit SIGKILL, wenn der Prozess auf SIGTERM nicht reagiert. Das zeigt `docker events --filter container=<container>` mit Zeitstempeln.
- Ein Orchestrator (Swarm, Kubernetes) killt bei fehlgeschlagenem Healthcheck. Plain Docker Compose tut das nicht, dort steht der Container nur auf `unhealthy`.

**Beheben bei OOM:**
- Limit in `compose.yaml` anheben:
  ```yaml
  services:
    web:
      deploy:
        resources:
          limits:
            memory: 1g
  ```
- Oder den Dienst sparsamer machen. Bei Node etwa `--max-old-space-size` unter das Containerlimit setzen, bei Java `-XX:MaxRAMPercentage=75`. Die Laufzeit räumt dann selbst auf, bevor der Kernel killt.

Schick mir die Ausgabe von Schritt 1 und 2, dann sage ich dir, welcher Fall es ist.
