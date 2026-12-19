Fehlgeschlagene Jobs nach drei Versuchen in failed_jobs ablegen

Ein Job mit kaputten Eingabedaten startete endlos neu und blockierte einen Worker, bis jemand ihn von Hand löschte.
Auf https://jobs.example.com stand dadurch einmal die ganze Warteschlange zwei Stunden lang still.
Nach dem dritten Fehlschlag verschiebt die Warteschlange den Job in die Tabelle `failed_jobs`, mit Job-ID, letzter Fehlermeldung und Zeitpunkt des letzten Versuchs.
`worker retry <job-id>` legt einen Job aus `failed_jobs` zurück in die Warteschlange.
Tests decken den dritten Fehlschlag und `worker retry` ab.
