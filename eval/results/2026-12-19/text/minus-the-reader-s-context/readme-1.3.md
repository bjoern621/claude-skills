## Install and use

1. Install Node.js 20 or newer, if not done yet.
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

Add options after the URL:

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to `N` links deep from the start URL (default: 3) |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` (default: 10) |
| `--format text\|json` | Prints the report as plain text or as JSON |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

### JSON output

`--format json` prints one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The status that linkcheck got for the link |
| `foundOn` | The page that holds the link |

### Exit codes

Use the exit code to fail a CI job on broken links:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on the crawled site

- linkcheck follows the rules in the site's `robots.txt`.
- linkcheck sends a few requests per second to one host at most.
