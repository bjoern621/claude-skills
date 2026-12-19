## Install and use

1. Install Node.js 20 or newer, if not done yet.
2. Install linkcheck:

   ```sh
   npm install -g linkcheck
   ```

3. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from page to page and lists every link that returns an HTTP error or times out.

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Lets you limit how many links deep linkcheck follows, 3 by default. |
| `--timeout SECONDS` | Sets how long linkcheck waits for each request, 10 seconds by default. |
| `--format text\|json` | Lets you choose between plain text and JSON output. |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP status that the link returned |
| `foundOn` | The page that contains the link |

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Meaning |
| --- | --- |
| `0` | Every link works. |
| `1` | At least one link is broken. |
| `2` | The command line holds a usage error. |

### Load on your site

- linkcheck respects `robots.txt`.
- linkcheck sends no more than a few requests per second to each host.
