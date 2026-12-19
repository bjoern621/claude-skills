Der Browser bewahrt die letzte Antwort von `/products` mit einer Versionsmarke auf, dem `ETag`. Beim nächsten Aufruf fragt er `api`, ob diese Version noch aktuell ist. Solange sich die Liste nicht geändert hat, antwortet `api` mit einem leeren `304` statt mit der ganzen Liste.

## Ablauf für eure Produktliste

**1. Erster Aufruf am Morgen**

Der Browser schickt `GET https://api.example.com/products`. `api` antwortet:

```
HTTP/1.1 200 OK
ETag: "v42"
Cache-Control: no-cache
Content-Type: application/json

[ ...die ganze Liste... ]
```

Der Browser legt die Liste zusammen mit `"v42"` in seinem Cache ab.

**2. Jeder weitere Aufruf, solange die Liste gleich bleibt**

Der Browser schickt dieselbe Anfrage mit einem zusätzlichen Header:

```
GET /products
If-None-Match: "v42"
```

`api` ermittelt das aktuelle ETag. Es lautet immer noch `"v42"`, also kommt:

```
HTTP/1.1 304 Not Modified
ETag: "v42"
```

Diese Antwort hat keinen Body. Der Browser nimmt die gespeicherte Liste. Euer JavaScript-`fetch` bekommt davon nichts mit: Es sieht ein `200` mit der Liste.

**3. Erster Aufruf nach einer Änderung am Mittag**

Der Browser schickt wieder `If-None-Match: "v42"`. Das aktuelle ETag lautet jetzt `"v43"`. `api` schickt deshalb ein `200` mit der neuen Liste und `ETag: "v43"`. Der Browser ersetzt seinen Eintrag.

## Was das spart und was nicht

- Die Liste selbst wandert nur nach einer Änderung über die Leitung, bei euch also ein paar Mal am Tag pro Nutzer.
- Jeder Aufruf kostet weiterhin eine Anfrage an `api` und wartet auf deren Antwort. Ein `304` ist nur wenige hundert Bytes groß und kommt daher schnell zurück.
- `Cache-Control: no-cache` erlaubt dem Browser, die Antwort zu speichern, verlangt aber vor jeder Verwendung die Rückfrage aus Schritt 2. Damit sieht jeder Nutzer eine Änderung beim nächsten Aufruf.

Wenn ein paar Minuten veraltete Daten in Ordnung sind, spart `Cache-Control: max-age=300` auch die Rückfrage. In diesen 5 Minuten nimmt der Browser die Liste direkt aus dem Cache und fragt erst danach wieder mit `If-None-Match` nach.

## Was `api` dafür tun muss

1. **Das ETag billig berechnen.** Es muss sich genau dann ändern, wenn sich die Liste ändert. Am günstigsten ist eine Versionsnummer oder der jüngste `updated_at`-Zeitstempel der Produkttabelle, etwa `"v42"` oder `"2026-12-19T11:03:00Z"`. Ein Hash über das fertige JSON funktioniert auch. Dann baut `api` die Liste aber bei jeder Anfrage vollständig zusammen und spart nur die Übertragung.
2. **`If-None-Match` vergleichen**, bevor die Liste geladen wird. Bei Gleichheit antwortet `api` sofort mit `304`.
3. **Kompression beachten.** Wenn ein Proxy vor `api` die Antwort mit gzip oder brotli komprimiert, ändert er manchmal ein starkes ETag in ein schwaches (`W/"v42"`) oder entfernt es ganz. Prüft deshalb im Netzwerk-Tab der Browser-Devtools, ob der Header wirklich beim Browser ankommt und ob bei der zweiten Anfrage `304` erscheint.

Mehr ist im Browser nicht nötig. Das Speichern und das Senden von `If-None-Match` übernimmt er selbst.
