## Install and use

1. Install linkcheck with Node.js 20 or newer:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of a site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and reports each link that returns an HTTP error or times out.

### Options

```
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N levels deep from the start URL | 3 |
| `--timeout SECONDS` | Reports a request as timed out after SECONDS | 10 |
| `--format text\|json` | Lets you choose plain text or JSON output | |
| `--external` | Checks links to other domains as well | Off: links to other domains get skipped |

### JSON output

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the request
- `foundOn`: the page that holds the link

### Exit codes

The exit code lets a script or a CI job fail on a broken link:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the checked site

- linkcheck skips every path that the site's `robots.txt` disallows.
- linkcheck sends a few requests per second at most to one host.
