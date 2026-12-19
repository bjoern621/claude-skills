## Install and use

1. Install linkcheck, on Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it with the URL where the crawl should start:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that answers with an HTTP error or times out.

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to N links deep from the start URL (default: 3). |
| `--timeout SECONDS` | Gives up on a request after SECONDS (default: 10). |
| `--format text\|json` | Lets you choose a text or a JSON report. |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

### Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Every link works. |
| `1` | At least one link is broken. |
| `2` | The command line holds a usage error. |

To fail a CI job on a broken link, run linkcheck as a step of the job.

### JSON report

With `--format json`, linkcheck prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP status of the answer |
| `foundOn` | The page that holds the link |

### Load on the crawled site

- linkcheck follows the rules in the site's `robots.txt`.
- linkcheck sends no more than a few requests per second to one host.
