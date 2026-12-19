## Install and use

1. Install linkcheck, which needs Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of the site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

| Option | Effect |
|---|---|
| `--depth N` | Follows links up to N levels deep from the start page (default: 3) |
| `--timeout SECONDS` | Counts a request as timed out after SECONDS (default: 10) |
| `--format text\|json` | Prints the report as text or as JSON |
| `--external` | Checks links to other domains as well (skipped by default) |

### JSON output

`--format json` prints one object per broken link:

| Field | Holds |
|---|---|
| `url` | The broken link |
| `status` | The HTTP status that the link returned |
| `foundOn` | The page that holds the link |

### Exit codes

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the crawled site

- linkcheck reads `robots.txt` and skips the pages that it disallows.
- It sends a few requests per second at most to each host.
