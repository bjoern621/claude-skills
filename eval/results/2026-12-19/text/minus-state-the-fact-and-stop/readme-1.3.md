## Install and use

1. Install `linkcheck` with npm. It requires Node.js 20 or newer.

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of a site:

   ```sh
   linkcheck https://example.com
   ```

   `linkcheck` follows the links on the site and lists every link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
|---|---|---|
| `--depth N` | Follows links up to `N` levels below the start page | 3 |
| `--timeout SECONDS` | Gives up on a single request after this many seconds | 10 |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Skips links to other domains |

### JSON report

With `--format json`, `linkcheck` prints one object per broken link:

| Field | Holds |
|---|---|
| `url` | The broken link |
| `status` | The result of the request to that link |
| `foundOn` | The page that contains the link |

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Result |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on the checked site

- `linkcheck` skips every URL that the site's `robots.txt` disallows.
- It sends at most 4 requests per second to one host.
