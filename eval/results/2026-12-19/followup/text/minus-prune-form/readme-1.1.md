## Install and use

1. Install linkcheck with npm. It requires Node.js 20 or newer:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and lists every link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N links deep from the start page | 3 |
| `--timeout SECONDS` | Counts a request as timed out after SECONDS | 10 |
| `--format text\|json` | Lets you print the report as text or JSON | |
| `--external` | Checks links to other domains as well | Off: linkcheck skips them |

### Read the JSON report

`--format json` prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | What the request to that link returned |
| `foundOn` | The page that holds the link |

### Fail a CI job on broken links

The exit code tells your script what linkcheck found:

| Exit code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Crawl politely

- linkcheck follows the rules in each site's `robots.txt`.
- linkcheck sends a few requests per second to one host at most.
