## Install and use

To install linkcheck on Node.js 20 or newer, run:

```sh
npm install -g linkcheck
```

To check a site, pass the URL where the crawl starts:

```sh
linkcheck https://example.com
```

linkcheck prints each link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
|---|---|---|
| `--depth N` | Follows links up to N levels deep from the start URL | 3 |
| `--timeout SECONDS` | Gives up on a request after this many seconds | 10 |
| `--format text\|json` | Sets the output format | `text` |
| `--external` | Checks links to other domains as well | Off |

### JSON output

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the error that the request returned
- `foundOn`: the page that holds the link

### Exit codes

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on the crawled site

- linkcheck follows the rules in `robots.txt`.
- It sends a few requests per second at most to each host.
