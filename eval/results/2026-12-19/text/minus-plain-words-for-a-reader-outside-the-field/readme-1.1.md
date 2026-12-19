## Install and use

To install linkcheck, run this with Node.js 20 or newer:

```sh
npm install -g linkcheck
```

To check a site, pass the URL to start from:

```sh
linkcheck https://example.com
```

linkcheck crawls the site and lists each link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N links deep from the start URL | 3 |
| `--timeout SECONDS` | Gives up on a request after this many seconds | 10 |
| `--external` | Checks links to other domains as well | Off: skips links to other domains |
| `--format json` | Prints the report as JSON | Text |

### JSON report

To read the report in a script, pass `--format json`.
linkcheck prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the HTTP error or the timeout
- `foundOn`: the page that holds the link

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### Load on the site

- linkcheck follows the rules in the site's `robots.txt`.
- It sends a few requests per second at most to each host.
