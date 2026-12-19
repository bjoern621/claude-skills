## Install and use

Install linkcheck globally with npm (requires Node.js 20 or newer):

```sh
npm install -g linkcheck
```

Pass a start URL to check the links of a site:

```sh
linkcheck https://example.com
```

- linkcheck follows the links from that page and reports each link that returns an HTTP error or times out.
- It respects the site's `robots.txt`.
- It sends a few requests per second to one host at most.

### Options

Add options after the URL:

```sh
linkcheck https://example.com --depth 2 --format json --external
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N levels deep | 3 |
| `--timeout SECONDS` | Counts a request as timed out after SECONDS | 10 |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Off |

### JSON report

`--format json` prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP status that the link returned |
| `foundOn` | The page that holds the link |

### Exit codes

The exit code lets a script or a CI job fail on a broken link:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |
