## Install and use

linkcheck requires Node.js 20 or newer.

1. Install linkcheck globally:

   ```sh
   npm install -g linkcheck
   ```

2. Pass the start page of the site to check:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Limits how many links deep linkcheck follows from the start page (default: 3) |
| `--timeout SECONDS` | Gives up on a request after this many seconds (default: 10) |
| `--format FORMAT` | Lets you choose `text` or `json` output |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | What the request for the link returned |
| `foundOn` | The page that holds the link |

### Load on the checked site

- linkcheck follows the site's `robots.txt`.
- linkcheck sends a few requests per second to one host at most.
