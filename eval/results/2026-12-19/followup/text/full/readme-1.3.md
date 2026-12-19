## Install and use

### Install

1. Install Node.js 20 or newer, if not done yet.
2. Install `linkcheck` globally:

   ```sh
   npm install -g linkcheck
   ```

### Check a site

To check a site, run `linkcheck` with the URL to start from:

```sh
linkcheck https://example.com
```

`linkcheck` crawls the site from that URL and prints each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N levels deep from the start URL | 3 |
| `--timeout SECONDS` | Counts a request as timed out after SECONDS | 10 |
| `--format text\|json` | Lets you choose plain text or JSON output | |
| `--external` | Checks links to other domains as well | Off |

### JSON output

With `--format json`, `linkcheck` prints one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The result of the failed request |
| `foundOn` | The page that holds the link |

### Exit codes

A CI job can fail on broken links through the exit code:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Crawling

- `linkcheck` skips every path that the site's `robots.txt` disallows.
- It sends a few requests per second to each host at most.
