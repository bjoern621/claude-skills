## Install and use

To install linkcheck, run this with Node.js 20 or newer:

```sh
npm install -g linkcheck
```

Pass the URL where the crawl starts to report every link that returns an HTTP error or times out:

```sh
linkcheck https://example.com
```

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N levels deep from the start URL | 3 |
| `--timeout SECONDS` | Gives up on a request after SECONDS | 10 |
| `--external` | Checks links to other domains as well | Off |
| `--format text\|json` | Sets the output format | |

### JSON output

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the request
- `foundOn`: the page that holds the link

### Exit codes

Exit codes let a CI job fail on a broken link:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the crawled site

- linkcheck follows `robots.txt`.
- linkcheck sends at most 4 requests per second to one host.
