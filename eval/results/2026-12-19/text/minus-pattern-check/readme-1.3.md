## Install and use

### Install

Install linkcheck globally with npm (requires Node.js 20 or newer):

```sh
npm install -g linkcheck
```

### Check a site

Run linkcheck with the URL to start from:

```sh
linkcheck https://example.com
```

- linkcheck follows the links from that page and reports each link that returns an HTTP error or times out.
- It skips every path that the site's `robots.txt` excludes.
- It sends a few requests per second to one host at most.

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to `N` levels deep from the start URL (default: 3). |
| `--timeout SECONDS` | Sets how long each request may take before linkcheck reports a timeout (default: 10). |
| `--format text\|json` | Lets you choose plain text or JSON output. |
| `--external` | Checks links to other domains as well (skipped by default). |

For example, to check a site two levels deep and print JSON:

```sh
linkcheck https://example.com --depth 2 --format json
```

### JSON output

With `--format json`, linkcheck prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The result of the request |
| `foundOn` | The page that holds the link |

### Exit codes

The exit code lets a script or a CI job fail on a broken link:

| Code | Meaning |
| --- | --- |
| `0` | Every link works. |
| `1` | At least one link is broken. |
| `2` | The command line holds a usage error. |
