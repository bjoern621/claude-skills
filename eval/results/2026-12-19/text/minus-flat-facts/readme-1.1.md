## Install and use

### Install

1. Install Node.js 20 or newer, if not done yet.
2. Install linkcheck globally:

   ```sh
   npm install -g linkcheck
   ```

### Check a site

Run linkcheck with the URL to start from:

```sh
linkcheck https://example.com
```

linkcheck crawls the site from that URL and lists each link that returns an HTTP error or times out.

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` levels deep from the start URL | `3` |
| `--timeout SECONDS` | Counts a request as timed out after `SECONDS` seconds | `10` |
| `--format text\|json` | Prints the report as text or JSON | |
| `--external` | Checks links to other domains as well | Off: links to other domains are skipped |

While it crawls, linkcheck:

- follows the `robots.txt` of each site
- sends a few requests per second to each host at most

### Read the JSON report

`--format json` prints one object per broken link:

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The result of the failed request |
| `foundOn` | The page that holds the link |

### Fail a CI job on broken links

Run linkcheck as a step of the job. The exit code tells the job the result:

| Exit code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |
