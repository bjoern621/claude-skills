Jobs nach dem dritten Fehlschlag in failed_jobs ablegen

Ein Job mit kaputten Eingabedaten startete endlos neu und blockierte einen Worker, bis jemand ihn von Hand löschte.
Auf https://jobs.example.com stand dadurch einmal die ganze Warteschlange zwei Stunden lang still.

Nach dem dritten Fehlschlag verschiebt die Warteschlange einen Job in die Tabelle `failed_jobs`.
Jeder Eintrag speichert die Job-ID, die letzte Fehlermeldung und den Zeitpunkt des letzten Versuchs.
Um einen Job erneut auszuführen, lege ihn mit `worker retry <job-id>` zurück in die Warteschlange.

Tests decken den dritten Fehlschlag und `worker retry` ab.
