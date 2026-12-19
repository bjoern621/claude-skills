Der Browser merkt sich zur Liste eine Versionskennung. Beim nächsten Abruf fragt er nur, ob sie noch stimmt, und lädt die Liste lediglich bei einer Änderung neu.

## Ablauf am Beispiel `/products`

**Erster Abruf.** Der Browser sendet `GET https://api.example.com/products`. `api` antwortet:

```
HTTP/1.1 200 OK
ETag: "products-v42"
Cache-Control: no-cache
Content-Type: application/json

[ ...die ganze Liste, sagen wir 300 KB... ]
```

Der Browser legt Liste und ETag in seinem Cache ab.

**Zweiter Abruf, Liste unverändert.** Der Browser hängt das ETag von selbst an:

```
GET /products
If-None-Match: "products-v42"
```

`api` vergleicht das mit der aktuellen Version. Bei Gleichheit antwortet er:

```
HTTP/1.1 304 Not Modified
ETag: "products-v42"
```

Diese Antwort ist ein paar hundert Bytes groß und hat keinen Body. Der Browser nimmt die Liste aus dem Cache. Dein JavaScript-`fetch()` bekommt trotzdem ein normales `200` mit der vollen Liste und merkt vom 304 nichts.

**Abruf nach einer Änderung.** Die Liste hat jetzt die Version `v43`. `api` sieht, dass `"products-v42"` veraltet ist, und schickt wieder `200` mit der neuen Liste und `ETag: "products-v43"`.

## Was ihr damit spart und was nicht

- **Gespart:** die Übertragung der Liste. Bei ein paar Änderungen am Tag endet fast jeder Abruf mit einem 304.
- **Bleibt:** eine Anfrage pro Abruf. Der Browser wartet also weiterhin eine Rundreise zu `api` ab. Mit `Cache-Control: no-cache` fragt er jedes Mal nach, und jede Änderung ist sofort sichtbar.
- **Auch diese Anfrage sparen:** Mit `Cache-Control: max-age=60` nutzt der Browser seine Kopie 60 Sekunden lang ohne jede Anfrage. Erst danach fragt er mit `If-None-Match` nach. Der Preis: Eine Änderung erscheint im schlimmsten Fall 60 Sekunden später. Bei einer Liste, die sich ein paar Mal am Tag ändert, lohnt sich das meist.

## Worauf es in `api` ankommt

- **Das ETag billig erzeugen.** Am besten aus einer Versionsnummer oder dem Zeitstempel der letzten Änderung an den Produkten, etwa `"products-" + max(updated_at)`. Baut `api` stattdessen jedes Mal die ganze Liste aus der Datenbank und hasht sie, spart ihr nur Bandbreite. Die Datenbankarbeit bleibt dann bei jedem Abruf.
- **Abhängigkeiten ins ETag aufnehmen.** Ändert sich die Liste je nach Nutzer, Sprache oder Query-Parametern (`?category=...`), muss das ETag diese Werte mit abbilden. Sonst bekommt Nutzer B ein 304 für die Liste von Nutzer A. Für nutzerabhängige Listen kommt zusätzlich `Cache-Control: private` dazu, damit kein CDN oder Proxy dazwischen sie teilt.
- **Komprimierung prüfen.** Wenn nginx oder ein CDN die Antwort mit gzip packt, ändert er manchmal das ETag zu `W/"products-v42"` oder entfernt es ganz. Einmal im Netzwerk-Tab der DevTools nachsehen: Ein zweiter Reload sollte `304` zeigen.

Viele Frameworks erledigen den Vergleich selbst, zum Beispiel Express (ETag standardmäßig an), Spring mit `ShallowEtagHeaderFilter` oder ASP.NET mit Middleware. Diese Varianten hashen allerdings die fertige Antwort und sparen damit nur Bandbreite. Sag mir, worin `api` geschrieben ist, dann zeige ich dir die Variante mit der Versionsnummer.
