## Install and use

1. Install linkcheck with npm. It needs Node.js 20 or later.

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of a site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links on the site and lists each link that returns an HTTP error or times out.

### Options

Add options after the URL, for example `linkcheck https://example.com --depth 5 --external`:

- `--depth N` follows links up to N levels below the start page (default: 3).
- `--timeout SECONDS` gives up on a request after SECONDS (default: 10).
- `--format text|json` lets you choose a text or a JSON report.
- `--external` checks links to other domains as well (skipped by default).

### Exit codes

Scripts and CI jobs can read the result from the exit code:

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### JSON report

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the request
- `foundOn`: the page that holds the link

### Load on the site

- linkcheck follows the rules in the site's `robots.txt`.
- It sends at most 4 requests per second to one host.
