## Install and use

1. Install Node.js 20 or later, if not done yet.
2. Install linkcheck:

   ```sh
   npm install -g linkcheck
   ```

3. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

| Option | What it does |
| --- | --- |
| `--depth N` | Follows links up to N links deep from the start page (default: 3) |
| `--timeout SECONDS` | Reports a request as timed out after SECONDS (default: 10) |
| `--format text\|json` | Lets you choose a text or a JSON report |
| `--external` | Checks links to other domains as well, which linkcheck skips by default |

For example, to check links to other domains as well, three links deep:

```sh
linkcheck https://example.com --depth 3 --external
```

### JSON report

`--format json` prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the request
- `foundOn`: the page that holds the link

### Exit codes

To fail a CI job on broken links, check the exit code:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

### Load on the crawled site

- linkcheck reads `robots.txt` and skips the pages that it disallows.
- linkcheck limits its requests to each host to a few per second, to avoid overloading the server.
