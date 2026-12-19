## Install and use

1. Install linkcheck with npm (requires Node.js 20 or newer):

   ```sh
   npm install -g linkcheck
   ```

2. Run linkcheck on the start page of the site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck crawls the site and lists each link that returns an HTTP error or times out.

### Options

| Option | Effect |
|---|---|
| `--depth N` | Follows links up to N links away from the start URL (default: 3) |
| `--timeout SECONDS` | Gives up on a request after this many seconds (default: 10) |
| `--format text\|json` | Lets you choose text or JSON output |
| `--external` | Checks links to other domains as well (skipped by default) |

### Exit codes

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

```json
{"url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/about"}
```

- `url`: the broken link
- `status`: the HTTP status that the link returned
- `foundOn`: the page that holds the link

### Load on the site

- linkcheck follows the `robots.txt` of each site that it crawls.
- It caps its requests to one host at a few per second.
