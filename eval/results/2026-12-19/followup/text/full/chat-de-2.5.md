**137 bedeutet: Der Prozess wurde mit SIGKILL beendet** (128 + Signal 9). SIGKILL lässt dem Prozess keine Zeit, noch etwas ins Log zu schreiben. Deshalb endet das Log mitten im normalen Betrieb.

Fast immer steckt der OOM-Killer dahinter: Der Container überschreitet sein Speicherlimit (oder der Host hat keinen RAM mehr), und der Kernel tötet den größten Prozess. Seltener schickt jemand von außen ein `docker kill`, oder ein Orchestrator tötet den Container.

## Ursache finden

1. **Hat der OOM-Killer zugeschlagen?**
   ```sh
   docker inspect --format '{{.State.OOMKilled}} {{.State.ExitCode}}' <container>
   ```
   `true 137` bestätigt es.

2. **Kernel-Log prüfen** (fängt auch den Fall ab, in dem der Host selbst keinen Speicher mehr hatte und `OOMKilled` trotzdem `false` zeigt):
   ```sh
   sudo dmesg -T | grep -i -E 'oom|killed process'
   # oder
   sudo journalctl -k | grep -i oom
   ```
   Dort steht, welcher Prozess wie viel Speicher hatte.

3. **Live zusehen, wie der Speicher wächst:**
   ```sh
   docker events --filter container=<container>   # zeigt "oom" und "kill" mit Zeitstempel
   docker stats <container>                       # MEM USAGE / LIMIT
   ```
   Steigt der Wert bis zum Limit und dann folgt der Neustart, ist die Sache klar.

4. **Welches Limit gilt?**
   ```sh
   docker inspect --format '{{.HostConfig.Memory}}' <container>   # Bytes, 0 = kein Limit
   ```
   In Compose steht es unter `mem_limit` oder `deploy.resources.limits.memory`.

## Danach

- **Limit zu knapp für normale Last:** Limit in der Compose-Datei erhöhen.
- **Speicher wächst stetig bis zum Limit:** Speicherleck in der Anwendung. Ein höheres Limit verschiebt den Neustart nur. Bei Node, Java oder Python zusätzlich prüfen, ob die Heap-Grenze der Laufzeit (`--max-old-space-size`, `-Xmx`) zum Container-Limit passt.
- **`OOMKilled` ist `false` und `dmesg` zeigt nichts:** In `docker events` nach einem `kill`-Event suchen. Dann beendet ein anderer Prozess oder ein Skript den Container von außen.

Wenn du die Ausgabe von Schritt 1 und 2 schickst, kann ich dir sagen, welcher Fall vorliegt.
