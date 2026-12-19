## Install and use

1. Install linkcheck with npm. It needs Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

The full command line reads `linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]`:

| Option | Effect |
|---|---|
| `--depth N` | Sets how many links deep linkcheck follows from the start page (default: 3) |
| `--timeout SECONDS` | Sets how long linkcheck waits for each request (default: 10) |
| `--format text\|json` | Lets you print the report as text or as JSON |
| `--external` | Checks links to other domains as well (skipped by default) |

### Exit codes

The exit code tells a script or a CI job the result:

| Code | Result |
|---|---|
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

### JSON report

With `--format json`, linkcheck prints one object per broken link:

| Field | Content |
|---|---|
| `url` | The broken link |
| `status` | The HTTP status that the link returned |
| `foundOn` | The page that holds the link |

### Load on the crawled site

linkcheck keeps its load on a site low:

- Respects `robots.txt`
- Sends at most 4 requests per second to one host
