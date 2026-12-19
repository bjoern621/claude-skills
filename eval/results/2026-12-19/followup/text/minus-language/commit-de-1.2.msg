Fehlgeschlagene Jobs nach drei Versuchen in `failed_jobs` ablegen

Ein Job mit kaputten Eingabedaten blockierte einen Worker, bis jemand ihn von Hand löschte.
Auf https://jobs.example.com stand dadurch einmal die ganze Warteschlange zwei Stunden lang still.

Nach dem dritten Fehlschlag legt `worker/queue.py` einen Job in der Tabelle `failed_jobs` ab.
Jeder Eintrag speichert die Job-ID, die letzte Fehlermeldung und den Zeitpunkt des letzten Versuchs.
Der Befehl `worker retry <job-id>` legt einen Job aus `failed_jobs` zurück in die Warteschlange.
Tests decken den dritten Fehlschlag und `worker retry` ab.
