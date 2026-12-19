## Install and use

Install `linkcheck` globally with npm (requires Node.js 20 or newer):

```sh
npm install -g linkcheck
```

To check a site, pass the URL where the crawl starts:

```sh
linkcheck https://example.com
```

`linkcheck` follows the links on each page and reports every link that returns an HTTP error or times out:

- It skips each path that the site's `robots.txt` disallows.
- It sends at most a few requests per second to one host.

### Tune the crawl

Add these options after the URL:

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to N levels away from the start URL (default: 3) |
| `--timeout SECONDS` | Fails a request after SECONDS seconds (default: 10) |
| `--format text\|json` | Lets you choose a text or a JSON report |
| `--external` | Checks links to other domains as well (skipped without this flag) |

### Read the report as JSON

With `--format json`, `linkcheck` prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP error or timeout that the request ran into |
| `foundOn` | The page that holds the link |

### Fail a build on broken links

Check the exit code to stop a CI job when a link breaks:

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |
