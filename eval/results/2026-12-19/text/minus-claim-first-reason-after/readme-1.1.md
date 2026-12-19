## Install and use

1. Install linkcheck with npm (requires Node.js 20 or newer):

   ```sh
   npm install -g linkcheck
   ```

2. Run linkcheck on the page where the crawl should start:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Sets how many links deep linkcheck follows from the start page (default: 3). |
| `--timeout SECONDS` | Sets how long linkcheck waits for each request (default: 10). |
| `--format text\|json` | Lets you choose plain text or JSON output. |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

### Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Every link works. |
| `1` | At least one link is broken. |
| `2` | The command line holds a usage error. |

### JSON output

With `--format json`, linkcheck prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the request to that link
- `foundOn`: the page that holds the link

### Load on the crawled site

- linkcheck follows the `robots.txt` of each site.
- linkcheck sends a few requests per second to one host at most.
