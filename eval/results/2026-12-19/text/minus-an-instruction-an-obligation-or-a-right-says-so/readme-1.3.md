## Install and use

Install linkcheck with npm, on Node.js 20 or later:

```sh
npm install -g linkcheck
```

Pass a start URL to report each link on the site that returns an HTTP error or times out:

```sh
linkcheck https://example.com
```

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to N levels deep from the start URL (default: 3) |
| `--timeout SECONDS` | Gives up on a request after SECONDS and reports its link as timed out (default: 10) |
| `--format text\|json` | Prints the report as text or as JSON |
| `--external` | Checks links to other domains as well, which linkcheck skips without this option |

### Exit codes

The exit code tells a script or a CI job whether the site has broken links:

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command has a usage error |

### JSON output

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the HTTP status that the link returned
- `foundOn`: the page that holds the link

### Load on the crawled site

- linkcheck skips every page that the site's `robots.txt` excludes.
- linkcheck sends at most 4 requests per second to one host.
