**137 heißt: Der Prozess wurde mit SIGKILL beendet** (128 + Signal 9). Den Prozess hat jemand von außen abgeschossen, und SIGKILL lässt ihm keine Zeit für eine letzte Logzeile. Deshalb endet dein Log auf einem normalen Request.

Meistens ist es der OOM-Killer: Der Container überschreitet sein Speicherlimit (oder der Host hat keinen RAM mehr), der Kernel beendet den Prozess, Docker startet ihn wegen der Restart-Policy neu.

## Ursache finden

**1. Hat der Kernel ihn wegen Speicher beendet?**

```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}'
```

- `true 137 …`: Speicherlimit erreicht. Die dritte Zahl zeigt das Limit in Bytes, `0` bedeutet ohne Limit.
- `false 137`: Weiter mit Schritt 3.

Liegt der Container unter Compose unter einem anderen Namen, nimm den Namen aus `docker ps`.

**2. Speicherverbrauch live beobachten**

```sh
docker stats web
```

Steigt `MEM USAGE` bis an `LIMIT` heran und fällt dann beim Neustart auf null, hast du die Ursache. Ein stetiger Anstieg über viele Requests deutet auf ein Speicherleck. Ein Sprung bei einem bestimmten Request deutet auf eine einzelne teure Operation, etwa einen großen Upload oder eine Abfrage ohne Limit.

Im Kernel-Log siehst du den Kill auch, falls das Limit vom Host statt vom Container kam:

```sh
sudo dmesg -T | grep -i -E 'killed process|oom'
```

**3. Wenn es kein OOM war: Wer hat SIGKILL geschickt?**

```sh
docker events --filter container=web
```

Lass das in einem zweiten Terminal laufen, bis der nächste Neustart kommt. Typische Absender:

- Ein `docker stop` oder `docker compose up`, der nach 10 Sekunden ohne Reaktion auf SIGTERM hart nachschießt. Dann siehst du `kill` mit `signal=15` und kurz danach `signal=9`.
- Ein Orchestrator (Swarm, Kubernetes, ein Watchdog-Skript), der nach einem fehlgeschlagenen Healthcheck neu startet. `docker inspect web --format '{{json .State.Health}}'` zeigt die letzten Healthcheck-Ergebnisse.

## Abhilfe bei OOM

- Limit anheben, in Compose zum Beispiel `mem_limit: 1g` oder `deploy.resources.limits.memory`.
- Bei Node die Heap-Grenze unter das Container-Limit legen (`NODE_OPTIONS=--max-old-space-size=768` bei 1 GB), damit Node selbst mit einer lesbaren Fehlermeldung abbricht, bevor der Kernel zuschlägt.
- Bei Java ähnlich mit `-XX:MaxRAMPercentage=75`.

Schick mir gern die Ausgabe von Schritt 1, dann sage ich dir, in welche Richtung es weitergeht.
