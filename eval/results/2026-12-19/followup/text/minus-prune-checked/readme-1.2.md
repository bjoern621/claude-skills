## Install and use

### Install

With Node.js 20 or newer, install linkcheck globally:

```sh
npm install -g linkcheck
```

### Check a site

Run linkcheck on the URL that the crawl starts from:

```sh
linkcheck https://example.com
```

- linkcheck lists each link that returns an HTTP error or times out.
- It follows the rules in the site's `robots.txt`.
- It sends at most a few requests per second to one host.
- It skips links to other domains unless you pass `--external`.

### Options

| Option | What it does | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links deep | 3 |
| `--timeout SECONDS` | Gives up on a request after `SECONDS` | 10 |
| `--format text\|json` | Lets you print the report as text or as JSON | |
| `--external` | Checks links to other domains as well | Off |

### Exit codes

To fail a CI job on a broken link, check the exit code:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### JSON output

With `--format json`, linkcheck prints one object per broken link:

| Field | Value |
| --- | --- |
| `url` | The broken link |
| `status` | The status of the request |
| `foundOn` | The page that holds the link |
