## Install and use

### Install

Install linkcheck with npm on Node.js 20 or newer:

```sh
npm install -g linkcheck
```

### Check a site

Pass the URL where the crawl starts:

```sh
linkcheck https://example.com
```

- linkcheck follows the links from that page and lists each link that returns an HTTP error or times out.
- It skips every path that the site's `robots.txt` disallows.
- It throttles its requests to each host.

### Options

Add options after the URL:

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N levels from the start URL | 3 |
| `--timeout SECONDS` | Fails a request after SECONDS without an answer | 10 |
| `--format text\|json` | Lets you choose plain text or JSON output | |
| `--external` | Checks links to other domains as well | Off |

### Exit codes

The exit code lets a CI job fail on a broken link:

| Code | Result |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The status of the failed request |
| `foundOn` | The page that holds the link |
