137 steht für 128 + 9: Der Prozess im Container ist mit Signal 9 (SIGKILL) beendet worden. SIGKILL lässt dem Prozess keine Zeit, noch etwas ins Log zu schreiben. Deshalb endet dein Log mitten im normalen Betrieb. Fast immer kommt dieses Signal vom OOM-Killer des Kernels, weil der Container mehr Speicher braucht, als er darf.

## Ursache finden

**1. Docker fragen, ob es OOM war**

```sh
docker inspect --format '{{.State.OOMKilled}} {{.State.ExitCode}}' <container>
```

`true 137` bestätigt den Speicher. Das Feld gilt nur für den letzten Lauf, also direkt nach einem Neustart prüfen.

**2. Das Limit des Containers ansehen**

```sh
docker inspect --format '{{.HostConfig.Memory}}' <container>
```

Die Zahl steht in Bytes, `0` heißt ohne Limit. Bei Compose steht das Limit unter `mem_limit` oder `deploy.resources.limits.memory`.

**3. Den Speicher live beobachten**

```sh
docker stats <container>
```

Steigt `MEM USAGE` bis an `LIMIT` und fällt dann mit dem Neustart auf null, hast du die Ursache.

**4. Im Kernel-Log nachsehen**

```sh
sudo dmesg -T | grep -i -E 'killed process|oom'
```

Hier taucht der Kill auch dann auf, wenn der Host selbst knapp wird und `OOMKilled` deshalb `false` zeigt. Die Zeile nennt den Prozessnamen und dessen Speicherverbrauch.

**5. Falls alles davon leer bleibt**

```sh
docker events --filter container=<container>
```

Hier siehst du, ob jemand von außen `kill` oder `stop` schickt. Ein `docker stop`, das nach 10 Sekunden nicht durchkommt, endet ebenfalls mit SIGKILL und 137.

## Wenn es der Speicher war

- **Limit anheben**, wenn die App den Speicher regulär braucht.
- **Leck suchen**, wenn der Verbrauch in `docker stats` über Stunden stetig steigt.
- **Laufzeit begrenzen**: Node, Java und andere Laufzeiten sehen das Container-Limit nicht immer. Setze z. B. `--max-old-space-size` bei Node oder `-XX:MaxRAMPercentage=75` bei Java, dann bricht die App selbst mit einer lesbaren Fehlermeldung ab, bevor der Kernel sie tötet.

Wenn du die Ausgabe von Schritt 1 und 4 schickst, kann ich dir sagen, welcher Fall vorliegt.
