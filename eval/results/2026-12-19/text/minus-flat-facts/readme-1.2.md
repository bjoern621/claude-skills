## Install and use

1. Install linkcheck with npm (requires Node.js 20 or newer):

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the URL to start the crawl from:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N links away from the start URL | 3 |
| `--timeout SECONDS` | Gives up on each request after SECONDS | 10 |
| `--format text\|json` | Prints the report as text or as JSON | |
| `--external` | Checks links to other domains as well | Links to other domains get skipped |

### Exit codes

Use the exit code to fail a CI job on a broken link:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The status of the failed request |
| `foundOn` | The page that holds the link |

### Load on the crawled site

- linkcheck skips each path that the site's `robots.txt` disallows.
- It sends at most 4 requests per second to one host.
