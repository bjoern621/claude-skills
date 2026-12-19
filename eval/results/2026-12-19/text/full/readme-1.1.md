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

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links deep from the start page | 3 |
| `--timeout SECONDS` | Gives up on a request after `SECONDS` | 10 |
| `--format FORMAT` | Prints the report as `text` or `json` | `text` |
| `--external` | Checks links to other domains as well | Off: links to other domains get skipped |

### Output as JSON

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the request
- `foundOn`: the page that holds the link

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error, such as an unknown option |

### Load on the crawled site

- linkcheck follows the `robots.txt` of each site.
- linkcheck sends at most 4 requests per second to one host.
