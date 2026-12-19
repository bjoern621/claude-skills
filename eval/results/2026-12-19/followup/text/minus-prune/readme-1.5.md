## Install and use

1. Install linkcheck with npm, which needs Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of a site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links on that site and prints each one that returns an HTTP error or times out.

### Options

Add options after the URL to change what linkcheck checks and prints:

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links away from the start page | `3` |
| `--timeout SECONDS` | Counts a request as failed after `SECONDS` without an answer | `10` |
| `--format text\|json` | Lets you choose text or JSON output | `text` |
| `--external` | Checks links to other domains as well | off |

For example, to check links to other domains up to five links deep:

```sh
linkcheck https://example.com --depth 5 --external
```

### Exit codes

Read the exit code to fail a CI job on a broken link:

| Code | Meaning |
| --- | --- |
| `0` | Every link works. |
| `1` | At least one link is broken. |
| `2` | The command line holds a usage error. |

### JSON output

`--format json` prints one object per broken link, with these fields:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | How the request failed |
| `foundOn` | The page that holds the link |

### Load on the site

linkcheck keeps its load on the checked site low:

- It skips every page that the site's `robots.txt` excludes.
- It sends at most a few requests per second to each host.
