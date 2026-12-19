## Install and use

1. Install linkcheck with npm, on Node.js 20 or newer:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links on that domain and lists each link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
|---|---|---|
| `--depth N` | Follows links up to N links deep from the start page | 3 |
| `--timeout SECONDS` | Gives up on a single request after this many seconds | 10 |
| `--external` | Checks links to other domains as well | Off: links to other domains get skipped |

### Output

`--format` lets you choose how linkcheck prints the broken links:

- `--format text` prints them for reading in a terminal.
- `--format json` prints one object per broken link, with the fields `url`, `status` and `foundOn`.

### Exit codes

To fail a CI job on a broken link, check the exit code:

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the sites it crawls

linkcheck keeps its crawl polite:

- Skips each path that the site's `robots.txt` disallows
- Sends only a few requests per second to one host
