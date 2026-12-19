## Install and use

1. Install linkcheck with npm (requires Node.js 20 or newer):

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Follow links up to `N` levels away from the start page (default: 3). |
| `--timeout SECONDS` | Give up on a request after `SECONDS` (default: 10). |
| `--format text\|json` | Print the report as text or JSON. |
| `--external` | Check links to other domains as well. linkcheck skips them by default. |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link. |
| `status` | The result of the request for that link. |
| `foundOn` | The page that contains the link. |

### Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Every link works. |
| `1` | At least one link is broken. |
| `2` | The command line holds a usage error. |

A CI job running linkcheck fails on the first build with a broken link.

### Load on your site

- linkcheck skips every path that the site's `robots.txt` disallows.
- linkcheck throttles its requests to each host to a few per second.
