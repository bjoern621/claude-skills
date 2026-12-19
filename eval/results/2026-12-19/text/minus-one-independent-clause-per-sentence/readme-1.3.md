## Install and use

1. Install `linkcheck` with npm (requires Node.js 20 or later):

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the URL where the crawl should start:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck prints every link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N links deep from the start URL | 3 |
| `--timeout SECONDS` | Counts a request as timed out after SECONDS seconds | 10 |
| `--format text\|json` | Lets you choose plain text or JSON output | |
| `--external` | Checks links to other domains as well | off |

### JSON output

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the outcome of the request
- `foundOn`: the page that holds the link

### Exit codes

The exit code lets a script or a CI job fail on a broken link:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the site

- linkcheck skips every path that the site's `robots.txt` disallows.
- It sends a few requests per second at most to each host.
