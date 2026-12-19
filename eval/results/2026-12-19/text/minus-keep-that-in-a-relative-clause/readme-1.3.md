## Install and use

Install linkcheck with npm. It needs Node.js 20 or later:

```sh
npm install -g linkcheck
```

To check a site, pass the URL to start the crawl from:

```sh
linkcheck https://example.com
```

linkcheck reports each link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N links away from the start URL | 3 |
| `--timeout SECONDS` | Reports a link as broken once its request takes longer than SECONDS | 10 |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Off: links to other domains get skipped |

### Exit codes

To fail a CI job on a broken link, run linkcheck as a step of the job:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### JSON report

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of its request
- `foundOn`: the page that holds the link

### Load on the crawled site

- linkcheck follows the site's `robots.txt`.
- It sends at most 4 requests per second to one host.
