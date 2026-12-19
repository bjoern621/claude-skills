**137 = 128 + 9: Der Prozess im Container wurde mit `SIGKILL` (Signal 9) beendet.** Er ist also nicht selbst abgestürzt. Jemand hat ihn von außen hart abgeschossen. Deshalb steht nichts im Log: Bei `SIGKILL` kann die App nichts mehr schreiben, die letzte Zeile ist einfach das, was sie gerade getan hat.

Meist kommt der Kill vom **OOM-Killer des Kernels**: Der Container braucht mehr RAM als sein Limit (`mem_limit` / `deploy.resources.limits.memory`) oder als der Host frei hat. Der Kernel beendet ihn, Docker startet ihn per `restart: always` neu, und das Spiel beginnt von vorn.

## Ursache finden

1. **Hat Docker den OOM-Kill gesehen?**
   ```sh
   docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}'
   ```
   `true 137 536870912` heißt: OOM-Kill bei einem Limit von 512 MB. `HostConfig.Memory` = `0` bedeutet kein Limit, dann war der ganze Host voll.

2. **Kernel-Log prüfen** (zeigt auch Kills, die Docker als `false` meldet):
   ```sh
   sudo dmesg -T | grep -i -E 'killed process|out of memory'
   ```
   Dort steht der Prozessname und wie viel Speicher er zum Zeitpunkt des Kills belegt hatte.

3. **Speicher live beobachten**, während der Container läuft:
   ```sh
   docker stats web
   ```
   Klettert `MEM USAGE` stetig bis an `LIMIT` und fällt dann beim Neustart auf null, ist es ein Speicherleck oder ein zu knappes Limit. Springt sie bei einem bestimmten Request hoch, löst dieser Request den Kill aus.

4. **Kein OOM? Dann andere Quellen für `SIGKILL`:**
   - `docker events --filter container=web` zeigt `kill`/`die`-Ereignisse und ob ein `docker stop`/`docker restart` von außen kam (z. B. Watchtower, ein Deploy-Skript).
   - Ein `docker stop` schickt erst `SIGTERM` und nach 10 s `SIGKILL`. Ignoriert die App `SIGTERM` (z. B. weil sie als Kind einer Shell läuft: `CMD npm start` statt `CMD ["node", "server.js"]`), endet auch ein normaler Stop mit 137.

## Abhilfe

- Limit erhöhen, wenn der Dienst den Speicher wirklich braucht.
- Sonst das Leck in der App suchen: Bei Node z. B. `--max-old-space-size` unter das Container-Limit setzen, dann wirft die App einen lesbaren Heap-Fehler ins Log, bevor der Kernel sie ohne Spur abschießt.

Schick mir gern die Ausgabe von Schritt 1 und 2, dann sage ich dir, welcher Fall es ist.
