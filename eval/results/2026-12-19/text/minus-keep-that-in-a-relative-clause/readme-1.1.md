## Install and use

1. Install linkcheck globally, with Node.js 20 or newer:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N levels deep from the start URL | 3 |
| `--timeout SECONDS` | Counts a request as timed out after this many seconds | 10 |
| `--external` | Checks links to other domains as well | Off: linkcheck skips other domains |

### Read the report in a script

To process the broken links in a script, add `--format json`:

```sh
linkcheck https://example.com --format json
```

linkcheck prints one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The result of the request |
| `foundOn` | The page that contains the link |

### Fail a CI job on broken links

The exit code lets a CI job fail when a link breaks:

| Exit code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error, such as an unknown option |

### Load on the crawled site

- linkcheck follows the rules in the site's `robots.txt`.
- linkcheck spaces its requests to one host to a few per second.
