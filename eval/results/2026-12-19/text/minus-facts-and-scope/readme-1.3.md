## Install and use

1. Install linkcheck. It requires Node.js 20 or newer:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the page where the crawl should start:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links on that site and lists each link that returns an HTTP error or times out.

### Options

| Option | Effect |
|---|---|
| `--depth N` | Sets how many links deep the crawl follows (default: 3) |
| `--timeout SECONDS` | Sets how long linkcheck waits for each request (default: 10) |
| `--format text\|json` | Lets you choose text or JSON output |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

For example, to crawl five links deep and print JSON:

```sh
linkcheck https://example.com --depth 5 --format json
```

### JSON output

The JSON format prints one object per broken link:

| Field | Content |
|---|---|
| `url` | The broken link |
| `status` | The HTTP status that the link returned |
| `foundOn` | The page that holds the link |

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Meaning |
|---|---|
| `0` | Every link works |
| `1` | At least one link returned an error or timed out |
| `2` | The command line holds a usage error |

### Load on the crawled site

- linkcheck skips every path that the site's `robots.txt` disallows.
- linkcheck limits the requests to each host to a few per second.
