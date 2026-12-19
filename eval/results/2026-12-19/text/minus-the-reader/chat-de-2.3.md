**137 bedeutet: Der Prozess wurde mit SIGKILL beendet** (128 + Signal 9). Er konnte nichts mehr loggen, deshalb wirkt die letzte Logzeile normal. Meist steckt der OOM-Killer dahinter: Der Container hat sein Speicherlimit überschritten.

## Ursache finden

**1. OOM-Kill prüfen**

```bash
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}'
```

- `true 137 …`: Der Container hat sein Limit überschritten. Die dritte Zahl zeigt das Limit in Bytes (`0` heißt kein Limit).
- `false 137`: weiter mit Schritt 2.

Unter Compose heißt der Container oft `projekt-web-1`. `docker ps -a` zeigt den Namen.

**2. Kernel-Log ansehen**

```bash
sudo dmesg -T | grep -iE 'killed process|out of memory|oom'
```

So findest du auch einen OOM-Kill des ganzen Hosts. Dann ist der Rechner selbst voll, und `OOMKilled` steht trotzdem auf `false`.

**3. Speicherverlauf beobachten**

```bash
docker stats web
```

Steigt `MEM USAGE` bis an `LIMIT` und fällt dann auf null, ist der Fall klar. Ein stetiger Anstieg über Minuten deutet auf ein Speicherleck. Ein plötzlicher Sprung deutet auf einen einzelnen teuren Request, etwa einen großen Upload oder eine Abfrage ohne Limit.

**4. Wer das Signal geschickt hat**

```bash
docker events --filter container=web
```

Steht vor `die` ein `kill` mit `signal=9` oder ein `stop`, kam das Signal von außen. Mögliche Quellen sind ein Skript, Watchtower, ein Orchestrator oder ein `docker stop`, dessen Timeout abgelaufen ist.

## Behebung je nach Befund

- **Limit zu knapp**: In Compose unter `deploy.resources.limits.memory` erhöhen.
- **Laufzeit kennt das Limit nicht**:
  - Java: `-XX:MaxRAMPercentage=75`
  - Node: `--max-old-space-size=<MB>` unterhalb des Limits
  - Python/Gunicorn: weniger Worker
- **Speicherleck**: Mit einem Heap-Profiler der jeweiligen Sprache den wachsenden Teil suchen.

Wenn du die Ausgabe von Schritt 1 und 2 schickst, sage ich dir, welcher Fall vorliegt.
