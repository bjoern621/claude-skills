**137 = 128 + 9.** Der Prozess im Container wurde mit Signal 9 (SIGKILL) beendet. SIGKILL lässt sich nicht abfangen, deshalb schreibt deine App keine letzte Fehlerzeile: Mitten im normalen Betrieb ist sie einfach weg. Danach startet Docker sie wegen der `restart:`-Policy neu, und das Spiel beginnt von vorn.

Fast immer schickt der Kernel dieses SIGKILL, weil der Container sein Speicherlimit überschreitet (OOM-Killer).

## Ursache finden

Bei Compose heißt der Container meist `<projekt>-web-1`, den genauen Namen zeigt `docker ps`.

**1. Hat Docker einen OOM-Kill registriert?**
```sh
docker inspect <container> --format '{{.State.OOMKilled}} {{.State.ExitCode}}'
```
`true 137` bedeutet, dass der Container sein Memory-Limit gesprengt hat.

**2. Was liefert der Kernel?**
```sh
sudo dmesg -T | grep -i -E 'oom|killed process'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```
Dort siehst du den getöteten Prozess und seinen Speicherverbrauch zum Zeitpunkt des Kills. Taucht er hier auf, während `OOMKilled` auf `false` steht, war dem ganzen Host der RAM ausgegangen.

**3. Den Kill live mitverfolgen:**
```sh
docker events --filter container=<container>
```
Ein `oom` direkt vor `kill` und `die` bestätigt den Verdacht.

**4. Speicher bis zum Kill beobachten:**
```sh
docker stats <container>
```
Läuft `MEM USAGE` gegen `LIMIT` hoch, bevor der Neustart kommt, hast du die Ursache.

## Wenn es OOM ist

- Prüf in der `docker-compose.yml` das Limit (`mem_limit:` oder `deploy.resources.limits.memory:`) und setz es höher.
- Wächst der Speicher bei jedem Request weiter, liegt ein Leak in der App vor. Ein höheres Limit verschiebt den Kill dann nur nach hinten.
- Bei Node, Java und ähnlichen Laufzeiten muss das Heap-Limit unter dem Container-Limit liegen, zum Beispiel `--max-old-space-size` oder `-Xmx`.

## Wenn es kein OOM ist

Zeigen weder `inspect` noch `dmesg` etwas, kommt das SIGKILL von außen. Mögliche Quellen:

- `docker stop` oder `docker compose up` beim Redeploy. Docker schickt zuerst SIGTERM und nach 10 Sekunden SIGKILL, falls die App SIGTERM ignoriert.
- Ein Watchdog oder Autoheal-Container, der bei fehlgeschlagenem Healthcheck neu startet.

Diese Quellen erkennst du ebenfalls in `docker events`.

Schick mir die Ausgabe von Schritt 1 und 2, dann sage ich dir, welcher Fall bei dir vorliegt.
