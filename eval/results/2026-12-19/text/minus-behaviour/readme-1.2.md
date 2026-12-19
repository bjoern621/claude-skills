## Install and use

Install linkcheck with npm (requires Node.js 20 or newer):

```sh
npm install -g linkcheck
```

### Check a site

Run linkcheck on the URL where the crawl should start:

```sh
linkcheck https://example.com
```

- linkcheck lists each link that returns an HTTP error or times out.
- It honours the site's `robots.txt`.
- It limits its requests to each host to a few per second.

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` levels deep from the start URL | `3` |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` seconds | `10` |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains | Off: linkcheck skips links to other domains |

### Exit codes

Use the exit code to fail a script or a CI job on broken links:

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

### JSON report

`--format json` prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP status code of the response |
| `foundOn` | The page that contains the link |
