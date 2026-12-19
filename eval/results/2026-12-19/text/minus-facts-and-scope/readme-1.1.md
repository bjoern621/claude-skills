## Install and use

Install linkcheck globally, with Node.js 20 or later:

```sh
npm install -g linkcheck
```

Check a site by passing the URL where the crawl starts:

```sh
linkcheck https://example.com
```

- linkcheck reports each link that returns an HTTP error or times out.
- linkcheck obeys `robots.txt`.
- linkcheck sends a few requests per second to each host at most.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to N levels deep from the start URL (default: 3) |
| `--timeout SECONDS` | Gives up on a request after SECONDS (default: 10) |
| `--format text\|json` | Lets you choose a text or a JSON report |
| `--external` | Checks links to other domains as well (default: skips them) |

### JSON report

With `--format json`, linkcheck prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

- `url`: the broken link
- `status`: the HTTP status of the response
- `foundOn`: the page that holds the link

### Exit codes

A script or CI job can read the result from the exit code:

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |
