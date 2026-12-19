**137 = 128 + 9: Der Prozess bekam SIGKILL.** Er konnte nichts mehr loggen, darum endet das Log mitten im normalen Betrieb. Häufigste Ursache: Speicher voll, der OOM-Killer beendet den Prozess.

## Ursache finden

**1. OOM prüfen**
```bash
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.State.FinishedAt}}'
```
`true` heißt: das Speicherlimit des Containers wurde gerissen.

**2. Kernel-Log ansehen**
```bash
sudo dmesg -T | grep -iE 'killed process|oom'
# oder
journalctl -k --since "1 hour ago" | grep -i oom
```
Hier steht auch ein OOM-Kill des ganzen Hosts. Den zeigt `OOMKilled` manchmal nicht an.

**3. Limit und Verbrauch vergleichen**
```bash
docker inspect web --format '{{.HostConfig.Memory}}'   # 0 = kein Limit
docker stats web
```
Steigt der Verbrauch bis kurz vor dem Neustart stetig an, deutet das auf ein Speicherleck oder ein zu knappes Limit hin.

**4. Andere Quellen von SIGKILL**, falls kein OOM vorliegt:
- `docker events --filter container=web` zeigt `kill`- oder `die`-Events und wer sie ausgelöst hat.
- Ein Tool wie autoheal oder ein Orchestrator startet den Container neu, weil der Healthcheck fehlschlägt. Prüfen mit `docker inspect web --format '{{json .State.Health}}'`.
- `docker stop` oder `restart` mit abgelaufenem Timeout (Standard 10 s) schickt nach SIGTERM ein SIGKILL.

## Wenn es OOM ist

- Limit in `compose.yaml` anheben:
  ```yaml
  services:
    web:
      deploy:
        resources:
          limits:
            memory: 1g
  ```
- Bei Java, Node und ähnlichen Laufzeiten den Heap an das Limit anpassen, etwa `-Xmx` oder `--max-old-space-size`. Sonst wächst der Heap über das Container-Limit hinaus.
- Bei stetigem Anstieg das Leck in der Anwendung suchen. Ein höheres Limit verschiebt den Absturz dann nur nach hinten.

Schick mir die Ausgabe von Schritt 1 und 2, dann sage ich dir, welcher Fall vorliegt.
