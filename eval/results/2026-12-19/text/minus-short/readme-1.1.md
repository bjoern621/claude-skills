## Install and use

### Install

To install, run with Node.js 20 or later:

```sh
npm install -g linkcheck
```

### Check a site

Pass the URL where the crawl starts:

```sh
linkcheck https://example.com
```

- linkcheck lists each link that returns an HTTP error or times out.
- It skips the paths that the site's `robots.txt` disallows.
- It sends a few requests per second at most to one host.

### Options

| Option | Effect |
|---|---|
| `--depth N` | Follows links up to `N` links away from the start URL (default: 3). |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` seconds (default: 10). |
| `--format text\|json` | Lets you choose a text or a JSON report. |
| `--external` | Checks links to other domains as well (default: skipped). |

### JSON report

`--format json` prints one object per broken link:

| Field | Content |
|---|---|
| `url` | The broken link |
| `status` | The status of the failed request |
| `foundOn` | The page that holds the link |

### Exit codes

The exit code lets a script or a CI job react to the result:

| Code | Meaning |
|---|---|
| 0 | Every link works. |
| 1 | At least one link is broken. |
| 2 | The command line holds a usage error. |
