## Install and use

### Install

Install linkcheck globally with npm (requires Node.js 20 or later):

```sh
npm install -g linkcheck
```

### Check a site

Pass the URL where the crawl starts:

```sh
linkcheck https://example.com
```

- Lists each link that returns an HTTP error or times out
- Follows the rules in the site's `robots.txt`
- Sends a few requests per second to one host at most

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to `N` links deep from the start URL (default: 3) |
| `--timeout SECONDS` | Gives up on a request after `SECONDS` (default: 10) |
| `--format text\|json` | Lets you choose a text or a JSON report |
| `--external` | Checks links to other domains as well (default: skipped) |

### Exit codes

Use the exit code to fail a script or a CI job on broken links:

| Code | Result |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds an invalid option or argument |

### JSON report

With `--format json`, linkcheck prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The result of the request, such as the HTTP status |
| `foundOn` | The page that holds the link |
