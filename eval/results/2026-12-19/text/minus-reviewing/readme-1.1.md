## Install and use

1. Install linkcheck with npm, on Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run linkcheck on the start page of the site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` levels deep from the start page | 3 |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` without an answer | 10 |
| `--format text\|json` | Lets you choose plain text or JSON output | |
| `--external` | Checks links to other domains as well | Off: linkcheck skips links to other domains |

For example, to check two levels deep, external links included:

```sh
linkcheck https://example.com --depth 2 --external
```

### JSON output

`--format json` prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The result of the request |
| `foundOn` | The page that holds the link |

### Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the crawled site

- linkcheck skips every page that the site's `robots.txt` excludes.
- linkcheck sends at most 4 requests per second to one host.
