## Install and use

1. Install linkcheck, if not done yet. It needs Node.js 20 or newer:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page. It lists each link that returns an HTTP error or times out.

### Options

Add any of these after the URL:

| Option | Effect | Default |
|---|---|---|
| `--depth N` | Follows links up to N links away from the start page | 3 |
| `--timeout SECONDS` | Gives up on a request after SECONDS | 10 |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Off: other domains get skipped |

### JSON report

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the request
- `foundOn`: the page that holds the link

### Exit codes

To fail a CI job on a broken link, check the exit code:

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on the crawled site

- linkcheck follows the site's `robots.txt`.
- It sends at most a few requests per second to one host.
