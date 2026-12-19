## Install and use

1. Install linkcheck with npm. It requires Node.js 20 or newer.

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the page where the crawl should start:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

| Option | Sets | Default |
| --- | --- | --- |
| `--depth N` | How many links deep linkcheck follows from the start page | `3` |
| `--timeout SECONDS` | How long each request may take | `10` |
| `--external` | Checks links to other domains as well | Skips links to other domains |
| `--format json` | Prints the result as JSON | Prints the result as text |

For example, to follow links five deep and check links to other sites:

```sh
linkcheck https://example.com --depth 5 --external
```

### JSON output

`--format json` prints one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The result of the request |
| `foundOn` | The page that holds the link |

### Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

### Load on the checked site

- linkcheck respects `robots.txt`.
- It sends at most a few requests per second to each host.
