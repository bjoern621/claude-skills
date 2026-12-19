**137 heißt: Der Prozess wurde mit SIGKILL beendet** (128 + Signal 9). SIGKILL kommt von außen und lässt dem Prozess keine Zeit, noch etwas zu loggen. Deshalb endet dein Log mitten im normalen Betrieb.

Fast immer schickt der Kernel dieses Signal, weil der Container sein Speicherlimit überschreitet (OOM-Killer). Seltener kommt es von `docker stop` oder `docker kill`, wenn der Prozess nach 10 Sekunden noch läuft.

## Ursache prüfen

**1. Hat der OOM-Killer zugeschlagen?**

```bash
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.State.FinishedAt}}'
```

`true 137` bestätigt den Speicherverdacht. Bei Compose heißt der Container oft `<projekt>-web-1`. Den Namen zeigt `docker ps -a`.

**2. Kernel-Log ansehen** (falls `OOMKilled` `false` zeigt, der Host aber selbst knapp ist):

```bash
sudo dmesg -T | grep -i -E 'killed process|out of memory'
```

Dort steht, welcher Prozess wann mit wie viel Speicher beendet wurde.

**3. Speicherverbrauch live beobachten:**

```bash
docker stats web
```

Steigt `MEM USAGE` bis an `LIMIT` und der Container startet dann neu, hast du die Ursache gefunden.

**4. Gesetztes Limit nachsehen** in der `docker-compose.yml` unter `web`:

```yaml
deploy:
  resources:
    limits:
      memory: 512M
```

oder `mem_limit:`. `docker inspect web --format '{{.HostConfig.Memory}}'` zeigt den Wert in Bytes. `0` bedeutet kein Limit, dann war der ganze Host voll.

## Danach

- **Limit zu knapp:** Erhöhe es. Bei JVM- oder Node-Diensten lohnt sich ein Blick auf deren eigenes Heap-Limit (`-Xmx`, `--max-old-space-size`), das unter dem Container-Limit liegen muss.
- **Verbrauch wächst stetig bis zum Kill:** Das deutet auf ein Speicherleck. Prüfe, welcher Request kurz vor dem Neustart lief, etwa ein großer Upload oder Export.
- **`OOMKilled` ist `false` und `dmesg` zeigt nichts:** Dann beendet jemand den Container von außen. Prüfe, ob ein Healthcheck-Tool wie `autoheal`, ein Deploy-Skript oder ein Orchestrator ihn neu startet.

Wenn du die Ausgabe von Schritt 1 und 3 schickst, kann ich die Ursache eingrenzen.
