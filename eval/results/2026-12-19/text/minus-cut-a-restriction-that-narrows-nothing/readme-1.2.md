## Install and use

1. Check that Node.js 20 or newer is installed:
   ```sh
   node --version
   ```
2. Install linkcheck globally:
   ```sh
   npm install -g linkcheck
   ```
3. Run it on the start page of your site:
   ```sh
   linkcheck https://example.com
   ```
   linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Without the option |
|---|---|---|
| `--depth N` | Follows links up to `N` links deep from the start URL | 3 links deep |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` seconds | 10 seconds |
| `--format text\|json` | Prints the report as text or as JSON | Text report |
| `--external` | Checks links to other domains as well | Links to other domains stay unchecked |

### Read the result in a script

linkcheck sets its exit code for CI jobs and scripts:

| Exit code | Meaning |
|---|---|
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

To process the broken links, run linkcheck with `--format json`.
It prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the request
- `foundOn`: the page that holds the link

### Load on the crawled site

- linkcheck follows the rules in the site's `robots.txt`.
- linkcheck sends no more than a few requests per second to one host.
