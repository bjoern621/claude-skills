## Install and use

1. Install linkcheck with npm (requires Node.js 20 or newer):

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start URL of a site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

```
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N links away from the start URL | 3 |
| `--timeout SECONDS` | Counts a request as timed out after this many seconds | 10 |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Skips other domains |

### Exit codes

To fail a CI job on a broken link, check the exit code:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### JSON report

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the request
- `foundOn`: the page that holds the link

### Load on the checked site

- linkcheck follows the site's `robots.txt`.
- linkcheck sends at most 4 requests per second to one host.
