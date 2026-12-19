## Install and use

linkcheck needs Node.js 20 or later.

1. Install linkcheck, if not done yet:

   ```sh
   npm install -g linkcheck
   ```

2. To check a site, pass the URL where the crawl starts:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

| Option | What it does | Default |
| --- | --- | --- |
| `--depth N` | Sets how many links deep linkcheck follows | 3 |
| `--timeout SECONDS` | Sets how long linkcheck waits for each request | 10 |
| `--format FORMAT` | Lets you choose `text` or `json` output | |
| `--external` | Checks links to other domains as well | Off |

### Exit codes

Use the exit code to fail a CI job on a broken link:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### JSON output

`--format json` prints one object per broken link:

```json
{"url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog"}
```

- `url`: the broken link
- `status`: the HTTP status that the link returned
- `foundOn`: the page that holds the link

### Load on the checked site

- linkcheck skips every path that the site's `robots.txt` disallows.
- linkcheck sends a few requests per second to each host at most.
