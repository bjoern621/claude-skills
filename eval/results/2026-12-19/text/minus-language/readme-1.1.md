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

### Change what linkcheck checks

Add an option after the URL:

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to `N` links deep from the start URL (default: 3). |
| `--timeout SECONDS` | Gives up on a request after `SECONDS` seconds (default: 10). |
| `--format text\|json` | Lets you choose plain text or JSON output. |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

### Read the JSON output

With `--format json`, linkcheck prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The result of the request |
| `foundOn` | The page that holds the link |

### Fail a CI job on broken links

Run linkcheck as a step of the job, which reads its exit code:

| Exit code | Meaning |
| --- | --- |
| 0 | Every link works. |
| 1 | At least one link is broken. |
| 2 | The command line holds a usage error. |

### Load on the crawled site

- linkcheck follows the site's `robots.txt`.
- linkcheck sends a few requests per second at most to each host.
