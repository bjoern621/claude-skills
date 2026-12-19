## Install and use

### Install

To install `linkcheck` globally, run (requires Node.js 20 or later):

```sh
npm install -g linkcheck
```

### Check a site

Pass the URL to start the crawl from:

```sh
linkcheck https://example.com
```

`linkcheck` follows the links on each page and reports every link that returns an HTTP error or times out.

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` levels deep from the start URL | 3 |
| `--timeout SECONDS` | Counts a link as broken once its request runs longer than `SECONDS` | 10 |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Off |

While crawling, `linkcheck`:
- Follows the rules in each site's `robots.txt`
- Sends at most 4 requests per second to one host

### Read the JSON report

With `--format json`, `linkcheck` prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP error or timeout that the link returned |
| `foundOn` | The page that holds the link |

### Use the exit code in CI

| Exit code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |
