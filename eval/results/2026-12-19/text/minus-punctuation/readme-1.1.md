## Install and use

1. Install linkcheck with npm (requires Node.js 20 or newer):

   ```sh
   npm install -g linkcheck
   ```

2. To check a site, run linkcheck with the URL where the crawl should start:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
|---|---|---|
| `--depth N` | Follows links up to N levels from the start URL | 3 |
| `--timeout SECONDS` | Counts a request as timed out after SECONDS | 10 |
| `--format text\|json` | Lets you choose plain text or JSON output | |
| `--external` | Checks links to other domains as well | Off: links to other domains get skipped |

### JSON output

`--format json` prints one object per broken link:

| Field | Content |
|---|---|
| `url` | The broken link |
| `status` | The HTTP status, or the timeout |
| `foundOn` | The page that holds the link |

### Exit codes

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on the crawled site

- linkcheck follows the site's `robots.txt`.
- linkcheck sends a few requests per second at most to each host.
