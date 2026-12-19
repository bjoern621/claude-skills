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

| Option | What it does |
|---|---|
| `--depth N` | Limits how many links deep linkcheck follows from the start page (default: 3) |
| `--timeout SECONDS` | Sets how long linkcheck waits for each request (default: 10) |
| `--format FORMAT` | Lets you choose `text` or `json` output |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

With `--format json`, linkcheck prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the failed request
- `foundOn`: the page that holds the link

### Exit codes

Use the exit code to fail a CI job on broken links:

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command holds a usage error |

### Crawling limits

- linkcheck follows the rules in the site's `robots.txt`.
- It sends at most a few requests per second to one host.
