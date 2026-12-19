**137 = 128 + 9**: Der Prozess im Container wurde mit Signal 9 (SIGKILL) beendet. SIGKILL lässt sich nicht abfangen, der Prozess stirbt sofort und kann nichts mehr loggen. Deshalb endet dein Log mitten im normalen Betrieb.

Meist schickt der Kernel das Signal, weil der Container sein Speicherlimit überschreitet (OOM-Killer). Seltener stoppt jemand den Container von außen, und Docker killt nach 10 Sekunden Wartezeit hart. Die Restart-Policy startet `web` danach neu, und das Spiel beginnt von vorn.

## Ursache finden

**1. Hat Docker einen OOM-Kill registriert?**
```sh
docker inspect web --format '{{.State.OOMKilled}} {{.State.ExitCode}} {{.State.FinishedAt}}'
```
`true 137` bestätigt den OOM-Kill durch das Speicherlimit des Containers.

**2. Was sagt der Kernel?**
```sh
sudo dmesg -T | grep -i -E 'killed process|out of memory'
# oder
sudo journalctl -k --since "1 hour ago" | grep -i oom
```
Eine Zeile wie `Memory cgroup out of memory: Killed process 12345 (node)` zeigt, welcher Prozess wann gestorben ist. Steht dort `Out of memory` ohne "cgroup", war der ganze Host voll. Dann meldet `OOMKilled` manchmal `false`.

**3. Wie viel Speicher darf und braucht der Container?**
```sh
docker inspect web --format '{{.HostConfig.Memory}}'   # 0 = kein Limit
docker stats web                                        # live mitlaufen lassen
```
Wächst `MEM USAGE` bis an `LIMIT` heran und der Container startet dann neu, ist der Fall klar.

**4. Kein OOM-Eintrag? Dann von außen gestoppt:**
```sh
docker events --filter container=web
```
Lass das laufen, bis der nächste Neustart kommt. Taucht `kill` oder `stop` vor `die` auf, hat ein anderes Programm den Container beendet: ein Deploy-Skript, Watchtower, ein Orchestrator oder ein fehlschlagender Healthcheck in Swarm oder Kubernetes.

## Wenn es OOM ist

- Limit anheben, in Compose zum Beispiel `mem_limit: 1g` oder `deploy.resources.limits.memory`.
- Oder den Speicherhunger der App senken. Bei Node etwa `--max-old-space-size` unter das Container-Limit setzen, bei der JVM `-XX:MaxRAMPercentage=75`. Dann wirft die Laufzeit einen lesbaren Fehler ins Log, bevor der Kernel killt.
- Steigt der Verbrauch über Stunden stetig an, liegt eher ein Speicherleck vor. Ein höheres Limit verschiebt den Neustart dann nur nach hinten.
