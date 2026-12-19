kind: readme-de

Schreibe den README-Abschnitt "Konfiguration" für `hookrelay`, einen kleinen Dienst, der Webhooks annimmt und an interne Dienste weiterleitet. Schreibe auf Deutsch.

Fakten zum Dienst:
- Die Konfiguration steht in `hookrelay.yaml` im Arbeitsverzeichnis.
- Jede Route hat einen Pfad, etwa `/github`, ein Ziel, etwa `http://api.internal:8080/events`, und optional ein Secret.
- Mit Secret prüft der Dienst die Signatur im Header `X-Signature-256` und lehnt Anfragen mit falscher Signatur mit 401 ab.
- Kann das Ziel nicht antworten, versucht der Dienst es bis zu 5 Mal, mit wachsendem Abstand bis höchstens 1 Minute.
- `listen` legt Adresse und Port fest, Standard `:9000`.
- Eine Änderung an der Datei wirkt nach einem Neustart des Dienstes.

Antworte nur mit dem Markdown-Abschnitt.
