## Install and use

1. Install linkcheck with npm. It requires Node.js 20 or later.

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of a site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and lists every broken link, meaning a link that returns an HTTP error or times out.

### Options

```
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links away from the start page | 3 |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` | 10 |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Skips other domains |

### JSON report

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the failed request
- `foundOn`: the page that holds the link

### Exit codes

To fail a CI step on a broken link, check the exit code:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the crawled site

- linkcheck skips every page that the site's `robots.txt` disallows.
- linkcheck sends no more than a few requests per second to any one host.
