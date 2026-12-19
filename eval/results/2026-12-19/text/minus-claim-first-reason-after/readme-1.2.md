## Install and use

1. Install linkcheck with npm (requires Node.js 20 or newer):

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the URL where the crawl should start:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists every link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links deep from the start URL | 3 |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` | 10 |
| `--external` | Checks links to other domains as well | Off |
| `--format text\|json` | Lets you choose plain text or JSON output | |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP error or the timeout that the request ended in |
| `foundOn` | The page that holds the link |

### Exit codes

Use the exit code to fail a CI job on broken links:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the crawled site

- linkcheck follows the rules in each site's `robots.txt`.
- linkcheck sends at most 4 requests per second to one host.
