## Install and use

1. Install linkcheck with npm, on Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start URL of the site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists every link that returns an HTTP error or times out.

### Change the crawl

The options go after the URL:

| Option | Effect |
|---|---|
| `--depth N` | Follows links up to N links deep from the start URL (default: 3) |
| `--timeout SECONDS` | Gives up on a request after SECONDS (default: 10) |
| `--format text\|json` | Prints the report as text or JSON |
| `--external` | Checks links to other domains as well (default: skipped) |

### Read the JSON report

With `--format json`, linkcheck prints one object per broken link:

- `url`: the broken link
- `status`: the outcome of the request
- `foundOn`: the page that holds the link

### Fail a CI step on a broken link

linkcheck sets its exit code by the result:

| Code | Result |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on the crawled site

- linkcheck respects `robots.txt`.
- It sends a few requests per second to one host at most.
