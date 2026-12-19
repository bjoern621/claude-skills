# Exit-Code 137

137 = 128 + 9, also **SIGKILL**. Der Prozess wurde von außen hart beendet. Deshalb steht nichts im Log: SIGKILL lässt sich nicht abfangen, der Prozess kann keine letzte Zeile mehr schreiben.

Häufigste Ursache: **Speicher**. Der Container überschreitet sein Memory-Limit (oder der Host hat keinen RAM mehr), und der OOM-Killer beendet ihn.

## Ursache finden

**1. Hat Docker einen OOM-Kill registriert?**

```bash
docker inspect --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}' <container>
```

- `true 137 …`: Der Container hat sein Limit gesprengt. Der dritte Wert ist das Limit in Bytes (`0` = kein Limit).
- `false 137`: Ein anderer Prozess hat ihn gekillt, oder der Kernel hat auf Host-Ebene zugeschlagen (siehe Punkt 2).

**2. Kernel-Log auf dem Host prüfen**

```bash
sudo dmesg -T | grep -iE 'oom|killed process'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```

Hier steht, welcher Prozess mit wie viel RSS gekillt wurde.

**3. Speicherverlauf live beobachten**

```bash
docker stats <container>
```

Steigt `MEM USAGE` bis an `LIMIT` heran, bevor der Neustart kommt, ist es ein Speicherproblem: ein Leck, zu viele Worker oder ein zu knappes Limit.

**4. Wer schickt das Signal?**

```bash
docker events --filter container=<container>
```

Ein `kill` mit `signal=9` direkt vor `die` deutet auf einen externen Auslöser: `docker stop` nach Timeout, ein Skript, ein Orchestrator (Swarm, Kubernetes, Nomad) wegen fehlgeschlagenem Healthcheck.

## Lösungen je nach Befund

| Befund | Maßnahme |
|---|---|
| `OOMKilled=true`, Limit knapp | Limit in Compose erhöhen: `mem_limit: 1g` bzw. `deploy.resources.limits.memory` |
| Speicher wächst stetig | Leck in der App suchen; als Notlösung Worker periodisch neu starten (z. B. Gunicorn `--max-requests`) |
| Viele Worker | Worker-Anzahl senken, jeder hält eigenen Speicher |
| Host-OOM, kein Limit gesetzt | Host-RAM prüfen, andere Container begrenzen, Swap prüfen |
| `kill` in `docker events` ohne OOM | Healthcheck und Orchestrator-Logs prüfen |

Schick mir gern die Ausgabe von Punkt 1 und 2, dann grenze ich es weiter ein.
