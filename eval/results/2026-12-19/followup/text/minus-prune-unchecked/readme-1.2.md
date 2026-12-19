## Install and use

### Install

1. Install Node.js 20 or newer, if not done yet.
2. Install linkcheck globally:

   ```sh
   npm install -g linkcheck
   ```

### Check a site

Pass the URL where the crawl starts:

```sh
linkcheck https://example.com
```

- linkcheck follows the links on the start URL's domain and prints each link that returns an HTTP error or times out.
- It obeys `robots.txt` and spaces out its requests to each host.

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Sets how many links deep the crawl follows. Default: 3. |
| `--timeout SECONDS` | Sets how long each request may take before the link counts as broken. Default: 10. |
| `--format text\|json` | Lets you print the report as text or as JSON. |
| `--external` | Checks links to other domains as well, which linkcheck skips by default. |

For example, to check two levels deep including links to other sites:

```sh
linkcheck https://example.com --depth 2 --external
```

### Exit codes

Use the exit code to fail a CI job on broken links:

| Code | Meaning |
| --- | --- |
| 0 | Every link works. |
| 1 | At least one link is broken. |
| 2 | The command line holds a usage error. |

### JSON output

`--format json` prints one object per broken link, such as:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

| Field | Content |
| --- | --- |
| `url` | The broken link |
| `status` | The HTTP status of the response |
| `foundOn` | The page that holds the link |
