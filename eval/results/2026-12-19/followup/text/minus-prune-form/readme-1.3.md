## Install and use

1. Install linkcheck with npm. It requires Node.js 20 or newer:
   ```sh
   npm install -g linkcheck
   ```
2. Run it on the page to start the crawl from:
   ```sh
   linkcheck https://example.com
   ```
   linkcheck lists each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect |
|---|---|
| `--depth N` | Follows links up to N links deep from the start page (default: 3) |
| `--timeout SECONDS` | Counts a request as timed out after this many seconds (default: 10) |
| `--format text\|json` | Lets you choose a text or a JSON report |
| `--external` | Checks links to other domains as well, which linkcheck skips without it |

### JSON report

`--format json` prints one object per broken link:

| Field | Content |
|---|---|
| `url` | The broken link |
| `status` | The result of the request to that link |
| `foundOn` | The page that holds the link |

### Exit codes

To fail a CI job on broken links, run linkcheck as a step in it:

| Code | Meaning |
|---|---|
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

### Load on the crawled site

- linkcheck follows the rules in the site's `robots.txt`.
- It sends at most a few requests per second to one host.
