## Install and use

linkcheck requires Node.js 20 or newer.

1. Install linkcheck globally:

   ```sh
   npm install -g linkcheck
   ```

2. Run linkcheck on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

Pass options after the URL:

| Option | What it lets you do | Without the option |
| --- | --- | --- |
| `--depth N` | Follow links up to `N` levels deep from the start page | linkcheck stops a few levels deep |
| `--timeout SECONDS` | Set how long linkcheck waits for each request | linkcheck waits several seconds |
| `--format text\|json` | Choose plain text or JSON output | linkcheck prints text |
| `--external` | Check links to other domains as well | linkcheck skips links to other domains |

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

### JSON output

With `--format json`, linkcheck prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the HTTP status that the link returned
- `foundOn`: the page holding the link

### Load on the site

- linkcheck skips every path that the site's `robots.txt` disallows.
- linkcheck sends at most a few requests per second to one host.
