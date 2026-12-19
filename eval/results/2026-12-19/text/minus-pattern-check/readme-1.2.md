## Install and use

### Install

Install `linkcheck` globally with npm, on Node.js 20 or later:

```sh
npm install -g linkcheck
```

### Check a site

Pass the start URL to check every link on the site:

```sh
linkcheck https://example.com
```

- linkcheck reports each link that returns an HTTP error or times out.
- It follows the `robots.txt` of each site.
- It sends a few requests per second to each host at most.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N levels deep from the start URL | 3 |
| `--timeout SECONDS` | Gives up on a request after SECONDS and reports the link | 10 |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Off: linkcheck skips them |

### Read the JSON report

With `--format json`, linkcheck prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The error that the link returned |
| `foundOn` | The page that holds the link |

### Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |
