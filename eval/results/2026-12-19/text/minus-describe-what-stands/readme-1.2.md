## Install and use

Install linkcheck and run it on the start URL of a site:

1. Check that Node.js 20 or later is installed:
   ```sh
   node --version
   ```
2. Install linkcheck:
   ```sh
   npm install -g linkcheck
   ```
3. Run it on the start URL:
   ```sh
   linkcheck https://example.com
   ```
   linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

The options go after the URL: `linkcheck <url> [options]`.

| Option | Effect |
| --- | --- |
| `--depth N` | Sets how many links deep linkcheck follows from the start URL (default: 3). |
| `--timeout SECONDS` | Sets how long linkcheck waits for each request (default: 10). |
| `--format text\|json` | Lets you choose text or JSON output. |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

### JSON output

With `--format json`, linkcheck prints one object per broken link, with these fields:

| Field | Value |
| --- | --- |
| `url` | The broken link |
| `status` | The result of the request for that link |
| `foundOn` | The page that holds the link |

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Meaning |
| --- | --- |
| 0 | Every link works. |
| 1 | At least one link is broken. |
| 2 | The command line holds a usage error. |

### Load on the checked site

- linkcheck respects `robots.txt`.
- linkcheck limits its requests to a few per second per host.
