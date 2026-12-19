## Install and use

1. Install Node.js 20 or newer, if not done yet.
2. Install linkcheck:

   ```sh
   npm install -g linkcheck
   ```

3. Run it on the page where the crawl should start:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

| Option | Effect |
|---|---|
| `--depth N` | Follows links up to N levels deep from the start URL (default: 3) |
| `--timeout SECONDS` | Gives up on a request after this many seconds (default: 10) |
| `--format text\|json` | Lets you choose a text or a JSON report |
| `--external` | Checks links to other domains as well (skipped by default) |

### JSON report

`--format json` prints one object per broken link:

| Field | Content |
|---|---|
| `url` | The broken link |
| `status` | The HTTP status of the response |
| `foundOn` | The page that holds the link |

### Exit codes

| Code | Meaning |
|---|---|
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

### Load on the crawled site

- linkcheck follows the rules in the site's `robots.txt`.
- It sends at most 4 requests per second to one host.
