## Install and use

To check a site for broken links:

1. Install `linkcheck` with npm, if not done yet. It needs Node.js 20 or later.

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the URL where the crawl should start:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists every link that returns an HTTP error or times out.

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Sets how many links deep the crawl follows (default: 3). |
| `--timeout SECONDS` | Sets how long linkcheck waits for each request before it reports the link as timed out (default: 10). |
| `--format FORMAT` | Lets you choose `text` or `json` output. |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

### JSON output

`--format json` prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

- `url` holds the broken link.
- `status` holds the HTTP status that the link returned.
- `foundOn` holds the page that contains the link.

### Exit codes

The exit code lets a CI job fail on broken links:

| Code | Meaning |
| --- | --- |
| `0` | Every link works. |
| `1` | At least one link is broken. |
| `2` | The command line holds a usage error. |

### Load on the checked site

- linkcheck skips the paths that a site's `robots.txt` disallows.
- linkcheck caps the requests per second to each host, to avoid overloading the site.
