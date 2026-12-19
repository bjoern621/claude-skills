## Install and use

### Install

Install `linkcheck` globally with npm (requires Node.js 20 or newer):

```sh
npm install -g linkcheck
```

### Check a site

Pass the URL of the start page:

```sh
linkcheck https://example.com
```

- linkcheck follows the links from that page and reports each link that returns an HTTP error or times out.
- It skips the pages that `robots.txt` excludes.
- It sends a few requests per second at most to one host.
- It skips links to other domains. Add `--external` to check them as well.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` levels deep from the start page | 3 |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` | 10 |
| `--format text\|json` | Prints the report as text or as JSON | text |
| `--external` | Checks links to other domains as well | off |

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

The exit code lets a CI job fail on a broken link:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |
