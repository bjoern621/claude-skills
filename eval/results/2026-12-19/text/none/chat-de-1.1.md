# HTTP-Caching mit `ETag` und `If-None-Match`

## Das Prinzip

Ein **ETag** ist ein Versionskennzeichen für eine Ressource. Der Browser fragt damit nach: „Ich habe Version X. Hat sich etwas geändert?“ Wenn nicht, antwortet der Server mit `304 Not Modified` und **ohne Body**. Die Liste wird also nicht erneut übertragen.

### Ablauf

**1. Erster Request**, der Browser hat noch nichts im Cache:

```http
GET /products HTTP/1.1
Host: api.example.com
```

```http
HTTP/1.1 200 OK
Content-Type: application/json
ETag: "v42-a1b2c3"
Cache-Control: no-cache

[ ...die komplette Produktliste... ]
```

Der Browser speichert Body und ETag.

**2. Späterer Request.** Der Browser schickt den ETag automatisch mit:

```http
GET /products HTTP/1.1
Host: api.example.com
If-None-Match: "v42-a1b2c3"
```

**3a. Nichts geändert:**

```http
HTTP/1.1 304 Not Modified
ETag: "v42-a1b2c3"
Cache-Control: no-cache
```

Es kommt kein Body. Der Browser nimmt die gecachte Version. Für euren JavaScript-Code sieht das wie ein normales `200` aus, denn `fetch()` liefert transparent den Cache-Inhalt.

**3b. Geändert:** Ein normales `200` mit neuem Body und neuem `ETag`.

## Welcher `Cache-Control`-Header passt?

Der ETag allein legt nur fest, *wie* revalidiert wird. *Wann* revalidiert wird, steuert `Cache-Control`:

| Header | Verhalten | Passt, wenn … |
|---|---|---|
| `no-cache` | Speichern erlaubt, aber **vor jeder Nutzung** per `If-None-Match` nachfragen | Änderungen sofort sichtbar sein sollen (meist die richtige Wahl für euch) |
| `max-age=300` | 5 Minuten lang ohne Nachfrage aus dem Cache, danach revalidieren | bis zu 5 Minuten alte Daten okay sind; spart auch die Roundtrips |
| `max-age=60, stale-while-revalidate=600` | Sofort aus dem Cache antworten, im Hintergrund revalidieren | Geschwindigkeit wichtiger ist als absolute Aktualität |
| `no-store` | Gar nicht cachen | **nicht** das, was ihr wollt |

Bei Daten, die sich nur ein paar Mal am Tag ändern, sind `no-cache` und eine kurze `max-age` beide sinnvoll. `no-cache` kostet pro Aufruf einen kleinen Roundtrip, liefert aber nie veraltete Daten. Ist die Liste nutzerspezifisch, ergänzt `private`, damit CDNs und Proxys sie nicht teilen.

## ETag serverseitig erzeugen

Es gibt zwei Varianten:

1. **Hash des Response-Bodys**, z. B. SHA-1 oder xxHash über das JSON. Das ist einfach und immer korrekt. Der Server muss die Liste aber trotzdem jedes Mal laden und serialisieren. Gespart wird nur Bandbreite, nicht Serverarbeit.
2. **Aus einer Versionsinfo ableiten**, z. B. `max(updated_at)` plus Anzahl der Zeilen oder ein Versionszähler, der bei jeder Änderung hochgezählt wird. Damit könnt ihr den `If-None-Match`-Vergleich **vor** der teuren Abfrage machen und sofort `304` zurückgeben. Für euren Fall ist das meist die bessere Wahl.

Beispiel (Node/Express, als Skizze):

```js
app.get('/products', async (req, res) => {
  // günstig: nur Versionsinfo holen
  const { version } = await db.query('SELECT max(updated_at) AS version, count(*) FROM products');
  const etag = `"products-${hash(version)}"`;

  res.set('ETag', etag);
  res.set('Cache-Control', 'no-cache');

  if (req.get('If-None-Match') === etag) {   // vereinfacht, siehe unten
    return res.status(304).end();
  }

  const products = await db.query('SELECT ... FROM products');  // teuer, nur wenn nötig
  res.json(products);
});
```

Hinweis: `If-None-Match` kann mehrere ETags enthalten (`"a", "b"`) oder `*`. Ein sauberer Vergleich zerlegt die Liste. Viele Frameworks (Express, Spring, ASP.NET, Django mit `ConditionalGetMiddleware`) erledigen das bereits für euch.

## Typische Stolperfallen

- **Kompression:** Manche Server oder Proxys (z. B. nginx mit gzip) wandeln starke ETags in schwache um (`W/"..."`) oder entfernen sie. Für `If-None-Match` gilt ein *schwacher* Vergleich, `W/"x"` passt also zu `"x"`. Prüft trotzdem, dass der Header am Browser ankommt.
- **Load Balancer mit mehreren Instanzen:** Der ETag muss auf allen Instanzen identisch berechnet werden. Inode-basierte ETags oder Werte mit Zufallsanteil sind ungeeignet.
- **Nicht-deterministisches JSON:** Ändert sich die Reihenfolge von Feldern oder Einträgen, ändert sich auch der Body-Hash. Dann gibt es nie ein `304`. Sortiert die Liste deshalb stabil.
- **CORS:** Der Browser macht die Revalidierung automatisch, auch cross-origin. Nur wenn euer JS den ETag selbst lesen will, braucht ihr `Access-Control-Expose-Headers: ETag`.
- **`Vary`:** Hängt die Antwort von Headern wie `Authorization` oder `Accept-Language` ab, gehört ein passendes `Vary` dazu.

## Testen mit curl

```bash
# ETag abholen
curl -sI https://api.example.com/products | grep -i etag

# Revalidierung simulieren, erwartet: HTTP/1.1 304
curl -sI -H 'If-None-Match: "v42-a1b2c3"' https://api.example.com/products
```

Im Browser seht ihr das in den DevTools im Network-Tab: Status `304` und eine sehr kleine übertragene Größe.

Wenn du mir sagst, in welchem Framework oder in welcher Sprache `api` geschrieben ist, kann ich dir eine konkrete Implementierung zeigen.
