## Install and use

1. Install linkcheck with npm. It needs Node.js 20 or newer:

   ```sh
   npm install -g linkcheck
   ```

2. Pass the URL that the crawl starts from:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists every link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` levels away from the start URL | 3 |
| `--timeout SECONDS` | Marks a link broken once its request runs longer than `SECONDS` | 10 |
| `--format text\|json` | Prints the report as text or as JSON | |
| `--external` | Checks links to other domains as well | Links to other domains get skipped |

For example, to check two levels deep with external links included:

```sh
linkcheck https://example.com --depth 2 --external
```

### Exit codes

Use the exit code to fail a CI job on broken links:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

- `url` holds the broken link.
- `status` holds the HTTP status that it returned.
- `foundOn` holds the page that links to it.

### Load on the crawled site

- linkcheck reads `robots.txt` and skips the paths that it disallows.
- linkcheck sends a few requests per second at most to each host.
