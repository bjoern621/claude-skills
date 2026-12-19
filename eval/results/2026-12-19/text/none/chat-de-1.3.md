# HTTP-Caching mit `ETag` und `If-None-Match`

## Das Prinzip: bedingte Requests

Ein **ETag** ist ein Fingerabdruck einer bestimmten Version einer Ressource. Der Ablauf:

**1. Erster Abruf:** Der Server schickt Daten plus ETag.
```http
GET /products HTTP/1.1
Host: api.example.com

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-cache
ETag: "v42-a1b2c3"

[ ...komplette Produktliste... ]
```
Der Browser legt Antwort und ETag im Cache ab.

**2. Späterer Abruf:** Der Browser fragt nach, ob sich etwas geändert hat.
```http
GET /products HTTP/1.1
Host: api.example.com
If-None-Match: "v42-a1b2c3"
```

**3a. Keine Änderung:** Der Server antwortet ohne Body.
```http
HTTP/1.1 304 Not Modified
ETag: "v42-a1b2c3"
Cache-Control: no-cache
```
Der Browser nimmt die gecachte Kopie. Es werden nur ein paar hundert Byte übertragen statt der ganzen Liste.

**3b. Geändert:** Der Server antwortet ganz normal mit `200 OK`, neuem Body und neuem ETag.

Der Browser macht das **automatisch**. Auch bei `fetch()` oder XHR müssen Sie im Frontend nichts tun. Für Ihren JavaScript-Code sieht eine 304-Antwort aus wie ein normales `200` mit vollem Body.

## Die richtige `Cache-Control`-Strategie

Für Daten, die sich ein paar Mal täglich ändern, gibt es zwei sinnvolle Varianten:

| Header | Verhalten | Wann geeignet |
|---|---|---|
| `Cache-Control: no-cache` | Vor jeder Nutzung wird per ETag revalidiert. Daten sind immer aktuell, Downloads entfallen trotzdem. | Wenn Änderungen sofort sichtbar sein müssen |
| `Cache-Control: max-age=60, stale-while-revalidate=300` | 60 s lang gar keine Anfrage. Danach wird die alte Kopie sofort angezeigt und im Hintergrund revalidiert. | Wenn ein paar Minuten Verzögerung okay sind. Spart auch die Round-Trips. |

Wichtig: `no-cache` heißt **nicht** „nicht cachen“, sondern „vor Nutzung nachfragen“. Gar nicht cachen bedeutet `no-store`, und das wollen Sie hier nicht.

Wenn die Liste nutzerspezifisch ist oder Auth erfordert, fügen Sie `private` hinzu, damit CDNs und Proxys sie nicht für alle cachen.

## Serverseitige Umsetzung

Der eigentliche Gewinn entsteht, wenn der Server das ETag **ohne** den teuren Teil der Arbeit berechnen kann. Ein Beispiel mit Node/Express:

```js
app.get('/products', async (req, res) => {
  // Billig: nur Versionszähler / letzter Änderungszeitpunkt aus der DB
  const version = await db.getProductsVersion(); // z.B. MAX(updated_at) oder Counter
  const etag = `"products-${version}"`;

  res.set('Cache-Control', 'no-cache');
  res.set('ETag', etag);

  if (req.fresh) {            // Express prüft If-None-Match gegen den ETag-Header
    return res.status(304).end();
  }

  const products = await db.getAllProducts(); // teuer, nur wenn nötig
  res.json(products);
});
```

Alternativ können Sie einen Hash über den serialisierten Body bilden. Express macht das standardmäßig automatisch mit einem schwachen ETag. Das spart Bandbreite, aber keine Server-Arbeit, weil die Liste trotzdem jedes Mal geladen und serialisiert wird.

## Typische Stolperfallen

- **Mehrere Instanzen:** Alle Server hinter dem Load Balancer müssen für dieselben Daten **dasselbe** ETag liefern. ETags aus Inode oder Zeitstempel des Dateisystems (früher Apache-Default) brechen das.
- **Kompression:** Komprimiert nginx oder ein CDN die Antwort, wird ein starkes ETag oft zu einem schwachen (`W/"..."`) umgeschrieben oder entfernt. Für `If-None-Match` ist das unproblematisch, weil dort ein schwacher Vergleich verwendet wird. Prüfen Sie trotzdem, ob der Header am Ende noch ankommt.
- **304 braucht die Header:** Die 304-Antwort sollte `ETag` und `Cache-Control` erneut mitschicken, damit der Browser seinen Cache-Eintrag aktualisiert.
- **CORS:** Läuft das Frontend auf einer anderen Origin, funktioniert das automatische Revalidieren ohne Zusatzaufwand. Setzen Sie `If-None-Match` dagegen **manuell** im `fetch`, löst das einen Preflight aus, weil der Header nicht CORS-safelisted ist. Wenn Ihr JS das ETag lesen soll, braucht es `Access-Control-Expose-Headers: ETag`. Meist ist beides unnötig, also überlassen Sie das Ganze dem Browser.
- **`fetch(..., { cache: 'no-store' })`** oder „Cache deaktivieren“ in den DevTools umgehen den Mechanismus beim Testen.

## Testen mit curl

```bash
# ETag holen
curl -sI https://api.example.com/products | grep -i etag

# Bedingter Request – erwartet: 304
curl -sI -H 'If-None-Match: "products-42"' https://api.example.com/products
```

Im Browser sehen Sie im Network-Tab der DevTools beim zweiten Laden den Status `304` und eine winzige übertragene Größe.

**Kurzempfehlung für Ihren Fall:** ETag aus einem Versionszähler bzw. `MAX(updated_at)` ableiten. Dazu `Cache-Control: no-cache` setzen, oder `max-age=60, stale-while-revalidate=300`, wenn kurze Verzögerungen akzeptabel sind.
