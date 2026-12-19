## Install and use

1. Install Node.js 20 or later, if not done yet.
2. Install linkcheck:

   ```sh
   npm install -g linkcheck
   ```

3. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck crawls the site from that page and prints each link that returns an HTTP error or times out.

### Options

Add options after the URL to change the crawl:

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Limits how many links deep linkcheck follows | `3` |
| `--timeout SECONDS` | Sets how long linkcheck waits for each request | `10` |
| `--format text\|json` | Lets you choose plain text or JSON output | |
| `--external` | Checks links to other domains as well | Off: linkcheck skips them |

### Exit codes

A script or a CI job can read the result from the exit code:

| Code | Meaning |
| --- | --- |
| `0` | Every link works. |
| `1` | At least one link is broken. |
| `2` | The command line holds a usage error. |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP status that the link returned |
| `foundOn` | The page that holds the link |

### Load on the crawled site

- linkcheck skips every page that the site's `robots.txt` disallows.
- linkcheck sends a few requests per second at most to one host.
