## Install and use

1. Install `linkcheck` globally, on Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   `linkcheck` crawls the site from that page and prints each link that returns an HTTP error or times out.

### Options

Add options after the URL:

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N links away from the start page | 3 |
| `--timeout SECONDS` | Counts a request as timed out after this many seconds | 10 |
| `--format text\|json` | Lets you choose plain text or JSON output | |
| `--external` | Checks links to other domains as well | Skips links to other domains |

### Exit codes

Use the exit code to fail a CI job on broken links:

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

### JSON output

With `--format json`, `linkcheck` prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The result of the request to that link |
| `foundOn` | The page that holds the link |

### Load on the crawled site

- `linkcheck` follows the `robots.txt` of each site that it crawls.
- It sends a few requests per second to one host at most.
