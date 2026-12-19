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

   linkcheck lists each link that answers with an HTTP error or times out.

### Options

Every option goes after the URL: `linkcheck <url> [options]`.

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links away from the start page | 3 |
| `--timeout SECONDS` | Counts a request as broken after `SECONDS` without an answer | 10 |
| `--format text\|json` | Lets you choose a text or JSON report | |
| `--external` | Checks links to other domains as well | Other domains skipped |

### JSON report

`--format json` prints one object per broken link, with these fields:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | What the request returned |
| `foundOn` | The page that holds the link |

### Exit codes

To fail a CI step on broken links, check the exit code:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on the site

- linkcheck skips every page that the site's `robots.txt` disallows.
- linkcheck sends at most a few requests per second to one host.
