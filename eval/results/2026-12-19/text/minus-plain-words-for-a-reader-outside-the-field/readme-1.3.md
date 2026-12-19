## Install and use

`linkcheck` requires Node.js 20 or newer.

1. Install it globally:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of a site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

| Option | Effect |
|---|---|
| `--depth N` | Follows links up to N levels away from the start URL (default: 3) |
| `--timeout SECONDS` | Gives up on a request after SECONDS (default: 10) |
| `--format text\|json` | Prints the report as text or JSON |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

### JSON output

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the status of the failed request
- `foundOn`: the page that holds the link

### Exit codes

Use the exit code to fail a CI job on broken links:

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the crawled site

- linkcheck skips every page that the site's `robots.txt` disallows.
- It sends a few requests per second at most to one host.
