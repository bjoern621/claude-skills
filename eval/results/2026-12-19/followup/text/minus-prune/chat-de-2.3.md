**137 = 128 + 9**: Der Prozess im Container wurde mit `SIGKILL` beendet. SIGKILL lässt sich nicht abfangen, deshalb schreibt die Anwendung nichts mehr ins Log und die letzte Zeile wirkt normal.

Die häufigste Ursache ist der **OOM-Killer**: Der Container überschreitet sein Speicherlimit (oder der Host hat keinen RAM mehr), und der Kernel beendet den Prozess.

## Ursache finden

**1. Hat der OOM-Killer zugeschlagen?**
```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.State.FinishedAt}}'
```
`true` bedeutet: Speicherlimit des Containers überschritten.

Bei Compose heißt der Container oft anders (`<projekt>-web-1`), den Namen zeigt `docker ps`.

**2. Kernel-Log prüfen** (fängt auch OOM des ganzen Hosts ab, wo `OOMKilled` manchmal `false` bleibt):
```sh
sudo dmesg -T | grep -iE 'killed process|out of memory|oom'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```

**3. Speicherverbrauch live beobachten:**
```sh
docker stats web
```
Steigt `MEM USAGE` bis an `LIMIT` heran, bevor der Neustart kommt, ist die Sache klar.

**4. Gesetztes Limit ansehen:**
```sh
docker inspect web --format '{{.HostConfig.Memory}}'   # Bytes, 0 = kein Limit
```

**5. Wer sonst SIGKILL schickt**, falls OOM ausscheidet:
```sh
docker events --filter container=web
```
Zeigt `kill`-Events mit Signal, etwa von einem Skript, einem Orchestrator oder `docker stop`, dessen Timeout (Standard 10 s) abgelaufen ist.

## Abhilfe bei OOM

- Limit erhöhen, in Compose:
  ```yaml
  services:
    web:
      deploy:
        resources:
          limits:
            memory: 1g
  ```
- Oder den Speicherbedarf der Anwendung begrenzen. Laufzeiten wie Node (`--max-old-space-size`) oder die JVM (`-Xmx`, `-XX:MaxRAMPercentage`) nutzen sonst mehr, als das Limit erlaubt.
- Wächst der Verbrauch mit jedem Request stetig an, deutet das auf ein Speicherleck hin.

Wenn du mir die Ausgabe von Schritt 1 und 2 schickst, kann ich die Ursache eingrenzen.
