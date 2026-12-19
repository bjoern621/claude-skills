Fehlgeschlagene Jobs nach dem dritten Versuch in failed_jobs ablegen

Ein Job mit kaputten Eingabedaten startete endlos neu und blockierte einen Worker, bis jemand ihn von Hand löschte.
Auf https://jobs.example.com stand dadurch einmal die ganze Warteschlange zwei Stunden lang still.
Nach dem dritten Fehlschlag landet ein Job in der Tabelle `failed_jobs`.
Jeder Eintrag speichert die Job-ID, die letzte Fehlermeldung und den Zeitpunkt des letzten Versuchs.
`worker retry <job-id>` legt einen Job aus `failed_jobs` zurück in die Warteschlange.
