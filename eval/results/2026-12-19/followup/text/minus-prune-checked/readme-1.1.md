## Install and use

1. Install linkcheck with npm. It needs Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the page where the crawl should start:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links on that site and prints each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links away from the start page | 3 |
| `--timeout SECONDS` | Counts a request as timed out after this many seconds | 10 |
| `--format json` | Prints one JSON object per broken link, with the fields `url`, `status` and `foundOn` | `text` |
| `--external` | Checks links to other domains as well | Skips other domains |

### Exit codes

To fail a CI job on a broken link, run linkcheck as a step of the job:

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

### Load on the site

- linkcheck follows the rules in the site's `robots.txt`.
- linkcheck sends no more than a few requests per second to one host.
