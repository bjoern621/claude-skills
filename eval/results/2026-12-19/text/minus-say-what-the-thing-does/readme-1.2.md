## Install and use

1. Install linkcheck with npm. It needs Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run linkcheck on the start page of the site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

```
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | What it sets | Default |
| --- | --- | --- |
| `--depth N` | How many links deep linkcheck follows from the start page | 3 |
| `--timeout SECONDS` | How long each request may take before linkcheck reports the link as timed out | 10 |
| `--external` | Checks links to other domains as well | Off: links to other domains get skipped |
| `--format text\|json` | Lets you choose plain text or JSON output | |

### JSON output

`--format json` prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP status that the link returned |
| `foundOn` | The page that holds the link |

### Exit codes

Use the exit code to fail a CI job on a broken link:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error, such as an unknown option |

### Load on the site

- linkcheck skips every path that the site's `robots.txt` disallows.
- linkcheck sends a few requests per second at most to each host.
