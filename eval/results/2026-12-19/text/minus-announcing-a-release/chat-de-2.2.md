137 = 128 + 9: Der Prozess wurde mit Signal 9 (SIGKILL) beendet. SIGKILL lässt sich nicht abfangen. Der Prozess stirbt sofort, mitten im Request, ohne eine Zeile zu schreiben. Deshalb sieht dein Log normal aus.

Meistens schickt der Kernel dieses Signal, weil der Container mehr Speicher braucht, als er darf (OOM-Killer).

## 1. Prüfen, ob es der OOM-Killer war

```bash
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.HostConfig.Memory}}'
```

- `true 137 536870912` heißt: OOM-Kill bei einem Limit von 512 MB.
- `HostConfig.Memory` = `0` heißt: kein Limit gesetzt. Dann hat der Host selbst keinen Speicher mehr.

Falls der Container gerade neu gestartet ist und `OOMKilled` schon wieder `false` zeigt, schau in die Events und ins Kernel-Log:

```bash
docker events --filter container=web --filter event=oom --filter event=die
sudo dmesg -T | grep -i -E 'killed process|oom'
```

Im `dmesg` steht der Prozessname und wie viel Speicher er zum Zeitpunkt des Kills belegt hat.

## 2. Speicherverlauf beobachten

```bash
docker stats web
```

Wenn `MEM USAGE` bis an `LIMIT` steigt und der Container dann neu startet, ist die Ursache klar. Steigt der Wert langsam über Stunden, deutet das auf ein Speicherleck. Springt er bei einem bestimmten Request hoch, sieh dir diesen Request an (großer Upload, große Datenbankabfrage, Bildverarbeitung).

## 3. Abhilfe

- Limit anheben, in `docker-compose.yml`:
  ```yaml
  services:
    web:
      mem_limit: 1g
  ```
- Oder die Laufzeit in der App begrenzen, damit sie selbst unter dem Limit bleibt, z. B. Node `--max-old-space-size=768`, Java `-XX:MaxRAMPercentage=75`.

## Wenn `OOMKilled` false ist

Dann kam das SIGKILL von außen:

- `docker stop` bzw. `docker compose down` wartet 10 Sekunden auf SIGTERM und schickt danach SIGKILL. Das passiert aber nur bei einem bewussten Stop.
- Ein Orchestrator (Swarm, Kubernetes) tötet den Container, wenn sein Healthcheck oder seine Liveness-Probe fehlschlägt. Dann `docker inspect web --format '{{json .State.Health}}'` prüfen.

Schick mir die Ausgabe von `docker inspect` und `dmesg`, dann kann ich die Ursache eingrenzen.
