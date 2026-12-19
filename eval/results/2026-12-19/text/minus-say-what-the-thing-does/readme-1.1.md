## Install and use

1. Install linkcheck with Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of the site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck crawls the site from that page and lists each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

- `--depth N`: follows links up to N links deep from the start page (default: 3)
- `--timeout SECONDS`: gives up on a request after this many seconds (default: 10)
- `--format text|json` lets you choose plain text or JSON for the report
- `--external`: checks links to other domains as well (skipped by default)

### JSON report

`--format json` prints one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The status of the failed request |
| `foundOn` | The page that holds the link |

### Exit codes

Use the exit code to fail a CI step on a broken link:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on the crawled site

- linkcheck follows the rules in each site's `robots.txt`.
- linkcheck sends a few requests per second at most to one host.
