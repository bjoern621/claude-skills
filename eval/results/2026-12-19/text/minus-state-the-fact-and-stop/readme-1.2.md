## Install and use

1. Check that Node.js 20 or later is installed:

   ```sh
   node --version
   ```

2. Install `linkcheck` globally with npm:

   ```sh
   npm install -g linkcheck
   ```

3. Run it on the start page of a site to list every link that returns an HTTP error or times out:

   ```sh
   linkcheck https://example.com
   ```

### Options

- `--depth N` lets you set how many links deep `linkcheck` follows from the start URL. Default: 3.
- `--timeout SECONDS` lets you set how long `linkcheck` waits for each request. Default: 10.
- `--format text|json` lets you choose plain text or JSON for the report.
- `--external` checks links to other domains as well. Without it, `linkcheck` skips those links.

### JSON report

Pass `--format json` to get one object per broken link:

```sh
linkcheck https://example.com --format json
```

Each object holds the fields `url`, `status` and `foundOn`.

### Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Every link works. |
| 1 | At least one link is broken. |
| 2 | The command line has a usage error. |

### Load on the crawled site

- `linkcheck` follows the rules in the site's `robots.txt`.
- It sends no more than a few requests per second to one host.
