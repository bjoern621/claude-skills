## Install and use

1. Install linkcheck with npm (requires Node.js 20 or newer):

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

| Option | Effect |
|---|---|
| `--depth N` | Follows links up to N levels deep from the start page (default: 3) |
| `--timeout SECONDS` | Gives up on a request after this many seconds (default: 10) |
| `--format text\|json` | Lets you choose a text or a JSON report |
| `--external` | Checks links to other domains as well (skipped by default) |

### JSON report

`--format json` prints one object per broken link:

| Field | Holds |
|---|---|
| `url` | The broken link |
| `status` | The result of the request to that link |
| `foundOn` | The page that holds the link |

### Exit codes

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on the site

- linkcheck follows the rules in the site's `robots.txt`.
- linkcheck sends a few requests per second to each host at most.
