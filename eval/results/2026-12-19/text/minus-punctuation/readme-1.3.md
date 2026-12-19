## Install and use

linkcheck requires Node.js 20 or newer.

1. Install linkcheck:
   ```sh
   npm install -g linkcheck
   ```
2. Run it on the start page of a site:
   ```sh
   linkcheck https://example.com
   ```
   linkcheck lists each link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
|---|---|---|
| `--depth N` | Follows links up to N links deep from the start page | 3 |
| `--timeout SECONDS` | Counts a request as broken after this many seconds | 10 |
| `--format text\|json` | Lets you choose text or JSON for the report | text |
| `--external` | Checks links to other domains as well | Off |

### Exit codes

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

To fail a CI job on broken links, run linkcheck as a step of the job:

```sh
linkcheck https://example.com --depth 5
```

### JSON report

`--format json` prints one object per broken link:

| Field | Content |
|---|---|
| `url` | The broken link |
| `status` | The result of the request |
| `foundOn` | The page that holds the link |

### Crawling

- linkcheck follows the rules in the site's `robots.txt`.
- It sends a few requests per second at most to one host.
- It skips links to other domains unless you pass `--external`.
