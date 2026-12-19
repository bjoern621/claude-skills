## Install and use

1. Install linkcheck with npm. It needs Node.js 20 or later:
   ```sh
   npm install -g linkcheck
   ```
2. To check a site, run linkcheck on its start page:
   ```sh
   linkcheck https://example.com
   ```
   linkcheck lists each link that returns an HTTP error or times out.

### Options

```
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | What it does | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links away from the start URL | 3 |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` | 10 |
| `--format text\|json` | Lets you choose plain text or JSON output | |
| `--external` | Checks links to other domains as well | Skips them |

### Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Every link works. |
| 1 | At least one link is broken. |
| 2 | The command line holds a usage error. |

### JSON output

`--format json` prints one object per broken link, with these fields:

| Field | Value |
| --- | --- |
| `url` | The broken link |
| `status` | The status that the link returned |
| `foundOn` | The page that holds the link |

### Load on the crawled site

- linkcheck follows the rules in each site's `robots.txt`.
- linkcheck limits the requests per second that it sends to one host.
