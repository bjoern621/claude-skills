## Install and use

### Install

1. Install Node.js 20 or newer, if not done yet.
2. Install linkcheck globally:

   ```sh
   npm install -g linkcheck
   ```

### Check a site

To check every link on a site, run linkcheck with the site's start URL:

```sh
linkcheck https://example.com
```

- linkcheck lists each link that returns an HTTP error or times out.
- linkcheck follows the site's `robots.txt`.
- linkcheck sends a few requests per second at most to each host.

### Change what linkcheck checks

Add options after the URL:

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format FORMAT] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links away from the start URL | 3 |
| `--timeout SECONDS` | Counts a request as failed after `SECONDS` without an answer | 10 |
| `--format FORMAT` | Prints the report as `text` or `json` | |
| `--external` | Checks links to other domains as well | Skips other domains |

### Fail a CI job on broken links

To fail a CI job on broken links, check the exit code:

| Exit code | Meaning |
| --- | --- |
| 0 | Every link works. |
| 1 | At least one link is broken. |
| 2 | The command line holds a usage error. |

### Read the JSON report

With `--format json`, linkcheck prints one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP status that the link returned |
| `foundOn` | The page that contains the link |
