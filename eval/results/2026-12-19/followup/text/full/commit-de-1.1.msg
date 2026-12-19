Endlose Neustarts kaputter Jobs beenden (blockierten die Warteschlange)

Ein Job mit kaputten Eingabedaten startete endlos neu und blockierte seinen Worker, bis jemand ihn von Hand löschte.
Auf https://jobs.example.com stand dadurch einmal die ganze Warteschlange zwei Stunden lang still.

Nach wiederholtem Fehlschlag legt `worker/queue.py` den Job in der Tabelle `failed_jobs` ab.
Jeder Eintrag speichert die Job-ID, die letzte Fehlermeldung und den Zeitpunkt des letzten Versuchs.
Mit `worker retry <job-id>` kannst du einen Job aus `failed_jobs` zurück in die Warteschlange legen.

`worker/test_queue.py` testet den Übergang nach `failed_jobs` und `worker retry`.
