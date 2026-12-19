## Konfiguration

hookrelay liest seine Einstellungen beim Start aus `hookrelay.yaml` im Arbeitsverzeichnis:

- `listen` legt Adresse und Port fest, auf denen hookrelay Webhooks annimmt.
  Ohne Angabe gilt `:9000`.
- Damit eine Änderung an der Datei wirkt, starte den Dienst neu.

### Routen

Jede Route leitet die Webhooks eines Pfads an einen internen Dienst weiter:

| Angabe | Pflicht | Beispiel | Wirkung |
|---|---|---|---|
| Pfad | muss | `/github` | hookrelay nimmt unter diesem Pfad Webhooks an. |
| Ziel | muss | `http://api.internal:8080/events` | hookrelay leitet jeden Webhook an diese Adresse weiter. |
| Secret | darf fehlen | – | hookrelay prüft damit die Signatur im Header `X-Signature-256`. |

### Signatur und Zustellung

- Mit Secret lehnt hookrelay jede Anfrage mit falscher Signatur mit `401` ab.
  Ohne Secret leitet hookrelay jede Anfrage ungeprüft weiter.
- Antwortet das Ziel nicht, versucht hookrelay die Zustellung einige Male erneut.
  Der Abstand zwischen den Versuchen wächst mit jedem Versuch.
