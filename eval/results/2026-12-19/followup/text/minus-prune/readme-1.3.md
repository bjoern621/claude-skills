## Install and use

1. Install linkcheck with npm, on Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the page to start from:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

Add options after the URL:

```sh
linkcheck https://example.com --depth 5 --timeout 30 --external --format json
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N links deep from the start page | 3 |
| `--timeout SECONDS` | Gives up on a request after SECONDS | 10 |
| `--format text\|json` | Lets you print the report as text or as JSON | |
| `--external` | Checks links to other domains as well | Links to other domains get skipped |

### Exit codes

Use the exit code to fail a CI job on broken links:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### JSON output

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the status that the link returned
- `foundOn`: the page holding the link

### Load on the site

linkcheck keeps its load on a site low:

- It skips every path that the site's `robots.txt` disallows.
- It sends at most a few requests per second to each host.
