## Konfiguration

hookrelay liest seine Konfiguration beim Start aus `hookrelay.yaml` im Arbeitsverzeichnis:

```yaml
# hookrelay.yaml
listen: ":9000"
routes:
  - path: /github
    target: http://api.internal:8080/events
    secret: "<geteiltes Secret>"
```

| Schlüssel | Pflicht | Bedeutung |
|---|---|---|
| `listen` | nein | Adresse und Port, auf denen hookrelay Webhooks annimmt (Standard: `:9000`) |
| `routes[].path` | ja | Pfad, unter dem hookrelay einen Webhook annimmt, etwa `/github` |
| `routes[].target` | ja | URL des internen Dienstes, an den hookrelay den Webhook weiterleitet |
| `routes[].secret` | nein | Secret, mit dem hookrelay die Signatur im Header `X-Signature-256` prüft |

- Mit `secret` lehnt hookrelay eine Anfrage mit falscher Signatur mit `401` ab.
- Ohne `secret` leitet hookrelay jede Anfrage ohne Prüfung weiter.
- Antwortet das Ziel nicht, versucht hookrelay es mehrmals erneut, mit wachsendem Abstand.
- Starte hookrelay nach jeder Änderung an `hookrelay.yaml` neu, damit die Änderung wirkt.
