## Install and use

1. Make sure Node.js 20 or later is installed, then install linkcheck:

   ```sh
   npm install -g linkcheck
   ```

2. Run linkcheck on the URL where the crawl starts:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists every link that returns an HTTP error or times out.

### Options

| Option | Effect |
|---|---|
| `--depth N` | Follows links up to N levels deep from the start URL (default: 3) |
| `--timeout SECONDS` | Gives each request up to SECONDS to answer before counting it as timed out (default: 10) |
| `--format text\|json` | Prints the report as text or JSON |
| `--external` | Checks links to other domains as well (default: skipped) |

### JSON output

`--format json` prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

- `url`: the broken link
- `status`: the HTTP status that the link returned
- `foundOn`: the page that holds the link

### Exit codes

A CI job can fail on broken links by checking the exit code:

| Code | Result |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Crawling

- linkcheck follows the rules in each site's `robots.txt`.
- linkcheck sends a few requests per second to one host at most.
