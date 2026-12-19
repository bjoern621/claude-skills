# HTTP-Caching mit `ETag` und `If-None-Match`

## Das Prinzip

Ein **ETag** ist eine Versionskennung, die der Server für eine Ressource vergibt. Der Browser merkt sich diese Kennung und fragt beim nächsten Mal nach, ob sich etwas geändert hat. Hat sich nichts geändert, schickt der Server nur einen leeren `304 Not Modified` statt der ganzen Liste.

### Ablauf

**1. Erster Request**, der Browser hat noch nichts im Cache:

```http
GET /products HTTP/1.1
Host: api.example.com
```

```http
HTTP/1.1 200 OK
Content-Type: application/json
ETag: "v42-a3f9c1"
Cache-Control: no-cache

[ { "id": 1, "name": "..." }, ... ]
```

**2. Folgender Request**: Der Browser sendet das gespeicherte ETag automatisch mit:

```http
GET /products HTTP/1.1
Host: api.example.com
If-None-Match: "v42-a3f9c1"
```

**3a. Keine Änderung.** Der Server antwortet ohne Body:

```http
HTTP/1.1 304 Not Modified
ETag: "v42-a3f9c1"
Cache-Control: no-cache
```

Der Browser nimmt dann die Daten aus seinem Cache.

**3b. Liste geändert.** Der Server antwortet mit `200`, neuem Body und neuem `ETag`.

Wichtig: Der Roundtrip zum Server findet trotzdem statt. Eingespart wird die **Übertragung des Bodys** und idealerweise auch die **Arbeit auf dem Server** (siehe unten).

## Passende `Cache-Control`-Einstellung für Ihren Fall

Bei Daten, die sich ein paar Mal am Tag ändern, gibt es zwei sinnvolle Varianten:

| Header | Verhalten | Wann sinnvoll |
|---|---|---|
| `Cache-Control: no-cache` | Der Browser darf cachen, **muss aber jedes Mal** per `If-None-Match` revalidieren | Änderungen sollen sofort sichtbar sein |
| `Cache-Control: max-age=60` | 60 s lang gar kein Request, danach Revalidierung | Wenige Sekunden bis Minuten Verzögerung sind akzeptabel |
| `max-age=60, stale-while-revalidate=300` | Liefert kurzzeitig veraltete Daten sofort aus und revalidiert im Hintergrund | Beste gefühlte Performance |

Hinweis: `no-cache` bedeutet trotz des Namens **nicht** „nicht cachen“. Das wäre `no-store`.

Falls die API nutzerspezifische Daten liefert, sollte zusätzlich `private` gesetzt werden, damit CDNs und Proxies die Antwort nicht teilen.

## Serverseitige Umsetzung

Das ETag muss sich ändern, **sobald sich der Inhalt ändert**, und darf sonst gleich bleiben. Zwei gängige Ansätze:

1. **Hash über den Response-Body** (z. B. SHA-1 oder xxHash). Das ist einfach und immer korrekt, spart aber nur Bandbreite, weil der Server die Liste trotzdem erst erzeugen muss.
2. **Aus Versionsinformationen ableiten**, z. B. `max(updated_at)` plus Anzahl der Datensätze oder ein Versionszähler, der bei jeder Änderung hochgezählt wird. Damit kann der Server den `304` liefern, **ohne die Liste zu laden**. Das spart deutlich mehr.

Beispiel (Node/Express, Variante 2):

```js
app.get('/products', async (req, res) => {
  const { version } = await db.query('SELECT max(updated_at) AS version, count(*) AS n FROM products');
  const etag = `"p-${version.getTime()}-${n}"`;

  res.set('ETag', etag);
  res.set('Cache-Control', 'no-cache');

  if (req.headers['if-none-match'] === etag) {
    return res.status(304).end();
  }

  const products = await db.query('SELECT * FROM products');
  res.json(products);
});
```

(Express erzeugt standardmäßig schon automatisch ETags per Hash. Das ist Variante 1.)

Achten Sie beim Vergleich darauf, dass `If-None-Match` auch mehrere ETags (`"a", "b"`) oder `*` enthalten kann. Auch die Weak-Variante `W/"..."` kommt vor.

## Typische Stolperfallen

- **Starke vs. schwache ETags:** `"abc"` bedeutet byte-identisch, `W/"abc"` bedeutet semantisch gleich. Reverse-Proxies wie nginx wandeln starke ETags beim Komprimieren (gzip/brotli) in schwache um oder entfernen sie. Bei `If-None-Match` wird schwach verglichen, das funktioniert also trotzdem. Prüfen Sie aber, ob Ihr Proxy das ETag überhaupt durchreicht.
- **Mehrere Server hinter einem Load Balancer:** Das ETag muss auf allen Instanzen identisch berechnet werden. Bei nginx-Datei-ETags (inode/mtime) ist das nicht der Fall, bei inhalts- oder versionsbasierten schon.
- **CORS:** Läuft das Frontend auf einer anderen Origin, funktioniert die Revalidierung im Browser trotzdem automatisch. Wenn Ihr JS-Code das ETag selbst lesen will, braucht es `Access-Control-Expose-Headers: ETag`.
- **`fetch()` im Browser:** Sie müssen nichts selbst tun. Der Browser hängt `If-None-Match` automatisch an und liefert Ihrem Code bei einem `304` transparent die gecachte Antwort mit Status `200`. Eingreifen müssen Sie nur, wenn Sie mit `cache: 'no-store'` o. Ä. arbeiten.
- **`Vary`:** Hängt die Antwort von Headern wie `Accept-Language` oder `Authorization` ab, sollte `Vary` gesetzt sein, damit keine falsche Variante aus dem Cache kommt.

## Testen

```bash
# ETag holen
curl -sI https://api.example.com/products | grep -i etag

# Revalidierung prüfen, erwartet: HTTP/1.1 304
curl -sI -H 'If-None-Match: "v42-a3f9c1"' https://api.example.com/products
```

In den Browser-DevTools sehen Sie im Netzwerk-Tab dann Status `304` und eine sehr kleine übertragene Größe.

**Empfehlung für Ihren Fall:** Verwenden Sie ein versionsbasiertes ETag (z. B. aus `max(updated_at)`) zusammen mit `Cache-Control: no-cache`. Wenn ein paar Minuten Verzögerung vertretbar sind, ist `max-age=60, stale-while-revalidate=300` die Variante mit der besten gefühlten Performance.
