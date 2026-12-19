## Install and use

1. Install Node.js 20 or later, if not done yet.
2. Install linkcheck:

   ```sh
   npm install -g linkcheck
   ```

3. Run it on the start page of a site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists every link that returns an HTTP error or times out.

### Options

| Option | Default | Effect |
|---|---|---|
| `--depth N` | 3 | Follows links up to N levels deep from the start page |
| `--timeout SECONDS` | 10 | Counts a request as timed out after this many seconds |
| `--format text\|json` | `text` | Lets you choose plain text or JSON output |
| `--external` | off | Checks links to other domains as well |

### Exit codes

The exit code lets a script or a CI job react to the result:

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### JSON output

`--format json` prints one object per broken link, with these fields:

| Field | Holds |
|---|---|
| `url` | The broken link |
| `status` | The status of the failed request |
| `foundOn` | The page holding the link |

### Load on the site

- linkcheck skips every path that the site's `robots.txt` disallows.
- It sends at most 4 requests per second to one host.
