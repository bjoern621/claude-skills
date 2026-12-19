## Install and use

Install linkcheck with npm, on Node.js 20 or later:

```sh
npm install -g linkcheck
```

To list every link on a site that returns an HTTP error or times out, run linkcheck with the URL to start from:

```sh
linkcheck https://example.com
```

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to N links deep from the start URL (default: 3) |
| `--timeout SECONDS` | Counts a request as timed out after SECONDS (default: 10) |
| `--format text\|json` | Lets you choose a text or a JSON report |
| `--external` | Checks links to other domains as well, which linkcheck skips by default |

### JSON report

With `--format json`, linkcheck prints one object per broken link:

- `url`: the broken link
- `status`: the status of the failed request
- `foundOn`: the page that holds the link

### Exit codes

The exit code lets a CI job fail on a broken link:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on the crawled site

linkcheck keeps its load on each host low:

- It follows the rules in `robots.txt`.
- It sends a few requests per second to one host at most.
