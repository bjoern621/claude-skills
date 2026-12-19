## Install and use

1. Install Node.js 20 or later, if not done yet.
2. Install linkcheck:

   ```sh
   npm install -g linkcheck
   ```

3. Run linkcheck on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
|---|---|---|
| `--depth N` | Follow links up to N links deep from the start page | 3 |
| `--timeout SECONDS` | Give up on a request after SECONDS | 10 |
| `--format text\|json` | Print the report as text or as JSON | |
| `--external` | Check links to other domains as well | Off |

### Exit codes

Use the exit code to fail a CI job on a broken link:

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

```json
{"url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog"}
```

- `url`: the broken link
- `status`: the HTTP status that the link returned
- `foundOn`: the page that holds the link

### Load on the crawled site

linkcheck limits its load on the site that it crawls:

- Follows `robots.txt`
- Sends a few requests per second to one host at most
