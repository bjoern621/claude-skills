## Was 137 bedeutet

Exit-Codes über 128 heißen: Der Prozess wurde durch ein Signal beendet, Code minus 128 ergibt die Signalnummer. 137 − 128 = 9, also **SIGKILL**. Der Kernel beendet den Prozess sofort, ohne ihm Zeit zum Aufräumen oder Loggen zu geben. Deshalb endet dein Log mitten im normalen Betrieb.

Der häufigste Auslöser ist der **OOM-Killer**: Der Container überschreitet sein Speicherlimit (oder der Host hat keinen RAM mehr), und der Kernel tötet den Prozess. Docker startet ihn dann wegen der Restart-Policy neu, und das Spiel beginnt von vorn.

## Ursache finden

**1. Hat Docker einen OOM-Kill registriert?**

```sh
docker inspect $(docker compose ps -q web) \
  --format 'OOMKilled={{.State.OOMKilled}} Limit={{.HostConfig.Memory}}'
```

- `OOMKilled=true`: Der Container hat sein Limit gesprengt. `Limit` zeigt das Limit in Bytes (0 heißt kein Limit).

**2. Speicherverlauf live beobachten**

```sh
docker stats $(docker compose ps -q web)
```

Wenn `MEM USAGE` bis an `LIMIT` steigt und der Container dann neu startet, hast du die Bestätigung.

**3. Kernel-Log des Hosts prüfen**

```sh
journalctl -k --since "1 hour ago" | grep -iE 'oom|killed process'
```

Dort steht, welcher Prozess mit wie viel Speicher getötet wurde. Das deckt auch den Fall ab, dass der ganze Host knapp an RAM war.

**4. Kein OOM? Dann schickt jemand anderes das Signal**

```sh
docker events --filter container=$(docker compose ps -q web)
```

Ein Eintrag `kill ... signal=9` kurz vor dem `die` zeigt einen externen Kill. Typische Quellen sind ein Autoheal-Container, der auf einen fehlschlagenden Healthcheck reagiert, ein Watchdog-Skript oder ein `docker stop`, dessen Timeout abläuft.

## Wenn es OOM ist

- Das Limit in der `compose.yaml` anheben (`deploy.resources.limits.memory` oder `mem_limit`), falls die App den Speicher legitim braucht.
- Bei Laufzeiten mit eigenem Heap die Heap-Größe unter das Containerlimit legen, etwa Node mit `--max-old-space-size` oder Java mit `-XX:MaxRAMPercentage=75`. Sonst wächst der Heap, bis der Kernel zuschlägt.
- Wenn der Speicher stetig steigt, ohne sich zu stabilisieren, liegt eher ein Speicherleck in der App vor. Mehr RAM verschiebt den Absturz dann nur nach hinten.

Wenn du die Ausgabe von Schritt 1 und 3 schickst, kann ich dir sagen, welcher Fall vorliegt.
