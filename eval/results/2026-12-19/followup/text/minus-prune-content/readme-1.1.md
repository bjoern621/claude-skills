## Install and use

1. Install [Node.js](https://nodejs.org) 20 or later, if not done yet.
2. Install linkcheck:

   ```sh
   npm install -g linkcheck
   ```

3. Run linkcheck on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck prints each link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links away from the start page | `3` |
| `--timeout SECONDS` | Gives up on a request after `SECONDS` seconds | `10` |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Skips links to other domains |

### JSON report

`--format json` prints one JSON object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the request
- `foundOn`: the page that holds the link

### Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

### Load on the crawled site

- linkcheck follows the rules in the site's `robots.txt`.
- linkcheck sends at most a few requests per second to each host.
