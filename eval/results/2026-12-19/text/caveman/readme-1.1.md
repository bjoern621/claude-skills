## Install and use

1. Install `linkcheck` with npm. It requires Node.js 20 or later.

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the URL where the crawl should start:

   ```sh
   linkcheck https://example.com
   ```

   `linkcheck` follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

Add options after the URL:

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links deep from the start URL | 3 |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` | 10 |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Skips links to other domains |

### JSON report

`--format json` prints one object per broken link, with these fields:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The reason why the link failed |
| `foundOn` | The page that holds the link |

### Exit codes

Use the exit code to fail a CI job on a broken link:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the site

`linkcheck` limits the load on the sites that it crawls:

- It follows the rules in `robots.txt`.
- It sends at most 4 requests per second to one host.
