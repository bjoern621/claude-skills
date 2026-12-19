## Install and use

1. Install `linkcheck` with npm. It needs Node.js 20 or later.
   ```sh
   npm install -g linkcheck
   ```
2. Run it on the page where the crawl should start:
   ```sh
   linkcheck https://example.com
   ```
   `linkcheck` follows the links on that site up to 3 links deep. It lists each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
|---|---|---|
| `--depth N` | Follows links up to `N` links deep from the start URL | 3 |
| `--timeout SECONDS` | Counts a request as broken once it runs longer than `SECONDS` | 10 |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Links to other domains get skipped |

### Exit codes

To fail a CI job on a broken link, run `linkcheck` as a step of the job. It exits with:

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### JSON report

`--format json` prints one object per broken link with these fields:

| Field | Content |
|---|---|
| `url` | The broken link |
| `status` | What the request for the link returned |
| `foundOn` | The page that holds the link |

### Load on the crawled site

- `linkcheck` follows the rules of each host's `robots.txt`.
- It sends at most 4 requests per second to one host.
