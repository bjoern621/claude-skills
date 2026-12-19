## Install and use

Install linkcheck with npm (requires Node.js 20 or later):

```sh
npm install -g linkcheck
```

To check a site, pass the URL where the crawl starts:

```sh
linkcheck https://example.com
```

linkcheck lists each link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
|---|---|---|
| `--depth N` | Follows links up to N levels deep from the start URL | 3 |
| `--timeout SECONDS` | Gives up on a request after this many seconds | 10 |
| `--format text\|json` | Prints the report as text or as JSON | `text` |
| `--external` | Checks links to other domains as well | Off: links to other domains get skipped |

For example, to follow links five levels deep and check links to other domains:

```sh
linkcheck https://example.com --depth 5 --external
```

### JSON output

With `--format json`, linkcheck prints one object per broken link:

- `url`: the broken link
- `status`: the result of the request for that link
- `foundOn`: the page that holds the link

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the crawled site

linkcheck limits its load on each site:

- It follows the rules in each site's `robots.txt`.
- It sends at most 4 requests per second to one host.
