**137 bedeutet: Der Prozess wurde mit SIGKILL beendet** (128 + Signal 9). SIGKILL lässt sich nicht abfangen, deshalb schreibt die Anwendung nichts mehr ins Log und die letzte Zeile sieht ganz normal aus.

Meist steckt der **OOM-Killer** dahinter: Der Container überschreitet sein Speicherlimit (oder der Host hat keinen RAM mehr), und der Kernel beendet den Prozess.

## Ursache finden

**1. Hat Docker einen OOM-Kill registriert?**

```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}'
```

- `true 137 …`: Der Container hat sein Speicherlimit gesprengt. Die dritte Zahl zeigt das Limit in Bytes (`0` heißt: kein Limit gesetzt).
- `false 137 …`: Das SIGKILL kam von woanders, siehe Schritt 3 und 4.

**2. Kernel-Log prüfen**

```sh
sudo dmesg -T | grep -iE 'killed process|out of memory|oom'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```

Hier steht, welcher Prozess wann mit wie viel Speicher beendet wurde. Ein Treffer bei `OOMKilled=false` heißt meist, dass dem **ganzen Host** der Speicher ausging.

**3. Docker-Events beobachten**

```sh
docker events --filter container=web
```

Ein `oom`-Event vor `die` bestätigt den Speicher. `kill` mit `signal=9` ohne `oom` heißt: Etwas hat den Container aktiv beendet, zum Beispiel ein `docker stop`/`docker kill`, ein Orchestrator oder ein Healthcheck-Skript.

**4. Healthcheck prüfen**

```sh
docker inspect web --format '{{json .State.Health}}' | jq
```

Schlägt der Healthcheck fehl und ein Tool wie Swarm, Compose mit `autoheal` oder ein Watchdog reagiert darauf, kommt ebenfalls 137 heraus.

**5. Speicherverbrauch live ansehen**

```sh
docker stats web
```

Steigt `MEM USAGE` bis knapp an `LIMIT` und der Container startet dann neu, ist die Sache klar.

## Wenn es Speicher ist

- **Limit zu knapp:** in `docker-compose.yml` anheben, z. B. `mem_limit: 1g` oder unter `deploy.resources.limits.memory`.
- **Laufzeit kennt das Limit nicht:** Node.js braucht `--max-old-space-size`, ältere JVMs `-XX:MaxRAMPercentage`. Sonst wächst der Heap über das Container-Limit hinaus.
- **Speicherleck:** Wächst der Verbrauch mit jedem Request stetig, hilft ein höheres Limit nur kurz. Dann einen Heap-Dump oder Profiler einsetzen.

Wenn du mir die Ausgabe von Schritt 1 und 2 schickst, kann ich die Ursache eingrenzen.
