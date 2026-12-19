## Install and use

Install linkcheck with npm (requires Node.js 20 or newer):

```sh
npm install -g linkcheck
```

Pass the start page of the site that you want to check:

```sh
linkcheck https://example.com
```

- linkcheck crawls the site from that page and lists each link that returns an HTTP error or times out.

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to N levels deep from the start page (default: 3) |
| `--timeout SECONDS` | Gives up on a request after this many seconds (default: 10) |
| `--format text\|json` | Lets you choose a text or a JSON report |
| `--external` | Checks links to other domains as well (default: skipped) |

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### JSON report

With `--format json`, linkcheck prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP status that the link returned |
| `foundOn` | The page that holds the link |

### Load on the checked site

- linkcheck follows the rules in the site's `robots.txt`.
- It sends no more than a few requests per second to one host.
