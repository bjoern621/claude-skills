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

   linkcheck follows the links on your site and lists each link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Sets how many links deep linkcheck follows from the start page | 3 |
| `--timeout SECONDS` | Sets how long linkcheck waits for each request | 10 |
| `--external` | Checks links to other domains as well | Links to other domains get skipped |

### Read the results in a script

Add `--format json` to get one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The status that linkcheck reports for the link |
| `foundOn` | The page that holds the link |

To read the results as text, use `--format text`.

### Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on your site

- linkcheck skips every page that the site's `robots.txt` disallows.
- linkcheck sends at most 4 requests per second to one host.
