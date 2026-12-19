# HTTP-Caching mit `ETag` und `If-None-Match`

Der Browser fragt beim Server nach, ob sich die Liste geändert hat. Die Liste selbst lädt er nur neu, wenn sie sich tatsächlich geändert hat.

## Ablauf für `https://api.example.com/products`

**1. Erster Aufruf.** Der Browser hat noch nichts im Cache. `api` antwortet mit der vollen Liste:

```
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-cache
ETag: "v1842"

[ ...400 KB Produkte... ]
```

Der Browser legt Body und `ETag` im Cache ab.

**2. Nächster Aufruf, Liste unverändert.** Der Browser hängt den gespeicherten Wert selbst an:

```
GET /products
If-None-Match: "v1842"
```

`api` vergleicht `"v1842"` mit dem aktuellen Stand. Der Wert stimmt überein, also antwortet `api` ohne Body:

```
HTTP/1.1 304 Not Modified
ETag: "v1842"
```

Über die Leitung gehen ein paar hundert Byte statt 400 KB. Der Browser nimmt die Liste aus seinem Cache. Ein `fetch()` in deinem Code sieht dabei ein normales `200` mit vollem Body und muss nichts davon wissen.

**3. Aufruf nach einer Änderung.** Jemand hat ein Produkt geändert, der aktuelle Stand ist jetzt `"v1843"`. Der Browser schickt weiter `If-None-Match: "v1842"`, und die Werte stimmen nicht mehr überein. `api` schickt deshalb `200` mit der neuen Liste und `ETag: "v1843"`, und der Browser ersetzt seinen Cache-Eintrag.

## Was du in `api` einbauen musst

- **ETag bilden.** Am günstigsten nimmst du eine Versionsnummer oder den Zeitstempel der letzten Änderung der Produkttabelle. Dann kann `api` mit `304` antworten, ohne die Liste aus der Datenbank zu laden und zu serialisieren. Ein Hash über den fertigen JSON-Body funktioniert auch, spart aber nur Bandbreite, keine Serverarbeit.
- **`If-None-Match` prüfen.** Wenn der Header gleich dem aktuellen ETag ist, antwortet `api` mit `304` und leerem Body. Viele Frameworks erledigen das selbst, zum Beispiel Express mit `etag` (standardmäßig aktiv) oder Spring mit `ShallowEtagHeaderFilter`. Diese Hash-Variante spart allerdings nur Bandbreite.
- **`Cache-Control` setzen.** Damit legst du fest, wann der Browser überhaupt nachfragt:
  - `no-cache`: Der Browser fragt bei jedem Aufruf mit `If-None-Match` nach. Nutzer sehen eine Änderung sofort, jeder Aufruf kostet aber einen Roundtrip.
  - `max-age=300`: Fünf Minuten lang nimmt der Browser die Liste ohne jede Anfrage aus dem Cache, danach fragt er mit `If-None-Match` nach. Bei ein paar Änderungen am Tag ist das meist der bessere Tausch, falls fünf Minuten Verzögerung für deine Nutzer in Ordnung sind.

## Stolperstellen

- Komprimiert ein Proxy oder CDN die Antwort, macht es aus `"v1842"` oft ein schwaches `W/"v1842"`. `api` sollte beide Formen als Treffer werten.
- Wird `/products` je nach Nutzer anders gefiltert, muss der ETag den Nutzer oder Filter enthalten. Sonst bekommt ein Nutzer womöglich ein `304` für die Liste eines anderen. Setze in dem Fall auch `Cache-Control: private`, damit ein geteilter Cache die Antwort nicht weiterreicht.
