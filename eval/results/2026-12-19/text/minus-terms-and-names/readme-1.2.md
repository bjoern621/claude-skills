## Install and use

1. Install linkcheck, on Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start URL of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists every link that returns an HTTP error or times out.

### Options

Add options after the URL, as in `linkcheck https://example.com --depth 5 --external`:

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to N levels from the start URL (default: 3) |
| `--timeout SECONDS` | Gives up on a request after SECONDS (default: 10) |
| `--format FORMAT` | Lets you choose a `text` or a `json` report |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

### Exit codes

Use the exit code to fail a CI job on broken links:

| Code | Meaning |
| --- | --- |
| `0` | Every link works. |
| `1` | At least one link is broken. |
| `2` | The command line holds a usage error. |

### JSON report

`--format json` prints one object per broken link, with these fields:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The error that the request returned |
| `foundOn` | The page that holds the link |

### Load on the site

- linkcheck follows the rules in the site's `robots.txt`.
- It caps the requests per second to each host.
