kind: commit

Schreibe die Commit-Nachricht (Betreffzeile und Text) für diese Änderung. Schreibe auf Deutsch.

Zusammenfassung des Diffs:
- `worker/queue.py`: Ein Job, der dreimal fehlschlägt, landet in der Tabelle `failed_jobs`, statt endlos neu zu starten.
- Jeder Eintrag in `failed_jobs` speichert die Job-ID, die letzte Fehlermeldung und den Zeitpunkt des letzten Versuchs.
- `worker/cli.py`: Der neue Befehl `worker retry <job-id>` legt einen Job aus `failed_jobs` zurück in die Warteschlange.
- Vor dieser Änderung blockierte ein Job mit kaputten Eingabedaten einen Worker, bis jemand ihn von Hand löschte. Auf `https://jobs.example.com` stand dadurch einmal die ganze Warteschlange zwei Stunden lang still.
- `worker/test_queue.py`: Tests für den dritten Fehlschlag und für `worker retry`.

Antworte nur mit der Commit-Nachricht.
