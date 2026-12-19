**137** heißt: Der Prozess wurde mit `SIGKILL` beendet (128 + Signal 9). Dein Programm hat also nicht selbst aufgehört, sondern wurde von außen hart abgeschossen. Deshalb steht im Log nichts: Der Prozess bekommt keine Gelegenheit mehr, etwas zu schreiben, und die letzte Zeile ist einfach der letzte Request vor dem Kill.

Der häufigste Grund ist der **OOM-Killer**: Der Container braucht mehr RAM als sein Limit (oder als der Host frei hat), und der Kernel beendet ihn.

## Ursache finden

**1. Prüfen, ob es OOM war**
```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}}'
```
`true 137` bestätigt den Speichermangel. Bei Compose ggf. den echten Containernamen aus `docker ps` nehmen.

**2. Kernel-Log ansehen** (fängt auch den Fall, dass der Host selbst knapp war und `OOMKilled` trotzdem `false` zeigt)
```sh
sudo dmesg -T | grep -i -E 'oom|killed process'
# oder
sudo journalctl -k | grep -i oom
```

**3. Gesetztes Limit ansehen**
```sh
docker inspect web --format '{{.HostConfig.Memory}}'
```
`0` bedeutet kein Limit. Dann ist der Host-RAM die Grenze.

**4. Verbrauch live beobachten**
```sh
docker stats web
```
Steigt `MEM USAGE` stetig bis zum Limit und fällt nach dem Neustart wieder auf einen niedrigen Wert, hat die Anwendung ein Speicherleck oder einfach zu wenig Platz.

**5. Wer hat getötet? Die Ereignisse mitschneiden**
```sh
docker events --filter container=web
```
Ein `oom`-Event vor `die` zeigt den Speichermangel. Ein `kill` ohne `oom` heißt, dass jemand anders `SIGKILL` geschickt hat.

## Andere Ursachen für 137, falls es kein OOM war

- **`docker stop` / `docker compose down` mit Timeout:** Docker schickt erst `SIGTERM` und nach 10 s `SIGKILL`. Ignoriert die App `SIGTERM` (z. B. weil sie als Kind einer Shell läuft und das Signal nie bekommt), endet sie mit 137.
- **Ein Watchdog oder Orchestrator** (autoheal, Swarm, Kubernetes) startet den Container neu, weil der Healthcheck fehlschlägt. Prüfen mit:
  ```sh
  docker inspect web --format '{{json .State.Health}}'
  ```

## Wenn es OOM ist

- Limit erhöhen, z. B. in Compose:
  ```yaml
  services:
    web:
      deploy:
        resources:
          limits:
            memory: 1g
  ```
- Bei Laufzeiten mit eigenem Heap die Grenze an das Container-Limit anpassen, sonst wächst der Heap über das Limit hinaus. Beispiele: Node `--max-old-space-size`, Java `-XX:MaxRAMPercentage`.
- Wächst der Speicher trotzdem stetig, liegt ein Leck vor. Dann lohnt ein Heap-Profil der App.

Wenn du mir die Ausgabe von Schritt 1 und 2 schickst, kann ich die Ursache eingrenzen.
