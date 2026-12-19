## Install and use

Install linkcheck with npm (requires Node.js 20 or newer):

```sh
npm install -g linkcheck
```

Run it on the page where the crawl should start:

```sh
linkcheck https://example.com
```

- linkcheck follows the links on each page it reaches and reports every link that returns an HTTP error or times out.
- It reads `robots.txt` and skips the paths that it disallows.
- It limits its requests to each host to a few per second.

### Options

- `--depth N` sets how many links deep the crawl follows from the start URL (default: 3).
- `--timeout SECONDS` sets how long each request may take before it counts as timed out (default: 10).
- `--format text|json` lets you choose plain text or JSON output.
- `--external` checks links to other domains as well (skipped by default).

### Exit codes

| Code | Meaning |
| ---- | ------- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error, such as an unknown option |

To fail a CI job on a broken link, run linkcheck as a step of the job:

```sh
linkcheck https://example.com --format json > broken-links.json
```

### JSON output

`--format json` prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

- `url`: the broken link
- `status`: the HTTP status that it returned
- `foundOn`: the page that holds the link
