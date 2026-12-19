## Konfiguration

hookrelay liest seine Einstellungen beim Start aus `hookrelay.yaml` im Arbeitsverzeichnis.

### Adresse

| Einstellung | Pflicht | Standard | Wirkung |
| --- | --- | --- | --- |
| `listen` | nein | `:9000` | Legt Adresse und Port fest, auf denen hookrelay Webhooks annimmt |

### Routen

Jede Route leitet Webhooks eines Pfads an einen internen Dienst weiter:

| Teil | Pflicht | Beispiel | Wirkung |
| --- | --- | --- | --- |
| Pfad | ja | `/github` | Legt fest, unter welchem Pfad hookrelay den Webhook annimmt |
| Ziel | ja | `http://api.internal:8080/events` | Legt fest, an welchen internen Dienst hookrelay den Webhook weiterleitet |
| Secret | nein | frei wählbar | Prüft die Signatur im Header `X-Signature-256` |

- Mit Secret lehnt hookrelay jede Anfrage mit falscher Signatur mit `401` ab.
- Ohne Secret leitet hookrelay jede Anfrage ungeprüft weiter.
- Antwortet das Ziel nicht, versucht hookrelay es mehrmals erneut, mit wachsendem Abstand.

### Änderungen übernehmen

- Starten Sie hookrelay nach jeder Änderung an `hookrelay.yaml` neu, damit die Änderung wirkt.
