## Install and use

1. Check that Node.js 20 or later runs on your machine:
   ```sh
   node --version
   ```
2. Install linkcheck:
   ```sh
   npm install -g linkcheck
   ```
3. Run it on the start page of your site:
   ```sh
   linkcheck https://example.com
   ```
   linkcheck lists every link that returns an HTTP error or times out.

### Options

Each option changes one default of the crawl:

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
|---|---|---|
| `--depth N` | Follows links up to `N` links deep from the start URL | `3` |
| `--timeout SECONDS` | Gives up on a request after `SECONDS` | `10` |
| `--format text\|json` | Sets the output format | `text` |
| `--external` | Checks links to other domains as well | Off: checks the start URL's domain |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

- `url`: the broken link
- `status`: the result of the request
- `foundOn`: the page that holds the link

### Exit codes

To fail a CI job on a broken link, check the exit code:

| Code | Meaning |
|---|---|
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | Usage error |

### Load on the crawled site

- linkcheck skips every page that `robots.txt` excludes.
- It sends a few requests per second to one host at most.
