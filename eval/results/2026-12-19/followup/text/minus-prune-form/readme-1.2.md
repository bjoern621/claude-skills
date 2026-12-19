## Install and use

### Install

Install linkcheck globally with npm, on Node.js 20 or newer:

```sh
npm install -g linkcheck
```

### Check a site

Pass the URL where the crawl should start:

```sh
linkcheck https://example.com
```

- linkcheck follows the links on each page and reports each link that returns an HTTP error or times out.
- It skips every path that the site's `robots.txt` disallows.
- It throttles its requests to each host.

### Options

Add options after the URL:

```sh
linkcheck https://example.com --depth 5 --timeout 20 --format json --external
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links deep from the start URL | `3` |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` | `10` |
| `--format text\|json` | Prints the report as text or as JSON | `text` |
| `--external` | Checks links to other domains as well | Skips links to other domains |

### Read the JSON report

`--format json` prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP status that the link returned |
| `foundOn` | The page that holds the link |

### Use the exit code in CI

Fail a build on broken links by checking the exit code:

| Exit code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |
