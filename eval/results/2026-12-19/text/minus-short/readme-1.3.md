## Install and use

linkcheck needs Node.js 20 or later.

1. Install it globally:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of a site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | What it does |
| --- | --- |
| `--depth N` | Follows links up to N links deep from the start URL. Default: 3. |
| `--timeout SECONDS` | Gives up on a request after SECONDS. Default: 10. |
| `--format text\|json` | Lets you choose plain text or JSON output. |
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

Use the exit code to fail a CI job on broken links:

| Code | Meaning |
| --- | --- |
| 0 | Every link works. |
| 1 | At least one link is broken. |
| 2 | The command line holds a usage error. |

### Load on the crawled site

- linkcheck follows the rules in the site's `robots.txt`.
- linkcheck sends at most a few requests per second to each host.
