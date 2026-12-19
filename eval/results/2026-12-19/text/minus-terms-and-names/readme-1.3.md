## Install and use

### Install

Install linkcheck with npm, on Node.js 20 or later:

```sh
npm install -g linkcheck
```

### Check a site

Run linkcheck with the URL to start from:

```sh
linkcheck https://example.com
```

- linkcheck follows the links on each page and reports every link that returns an HTTP error or times out.
- It skips links to other domains unless you pass `--external`.
- It skips the paths that the site's `robots.txt` excludes.
- It sends a few requests per second to one host at most.

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to N links deep from the start URL (default: 3) |
| `--timeout SECONDS` | Gives up on a request after SECONDS (default: 10) |
| `--format text\|json` | Lets you print the report as text or as JSON |
| `--external` | Checks links to other domains as well |

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | Usage error |

### JSON output

`--format json` prints one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP status that the link returned |
| `foundOn` | The page that holds the link |
