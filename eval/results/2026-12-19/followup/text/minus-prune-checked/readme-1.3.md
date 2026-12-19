## Install and use

### Install linkcheck

linkcheck requires Node.js 20 or newer:

```sh
npm install -g linkcheck
```

### Check a site

Run linkcheck with the URL where the crawl should start:

```sh
linkcheck https://example.com
```

- linkcheck lists each link that returns an HTTP error or times out.
- It skips each page that the site's `robots.txt` disallows.
- It sends a few requests per second at most to one host.

### Change the crawl

Add options after the URL:

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` links deep from the start URL | 3 |
| `--timeout SECONDS` | Fails a request that gets no response within `SECONDS` | 10 |
| `--format text\|json` | Lets you choose text or JSON output | |
| `--external` | Checks links to other domains as well | Off: links to other domains get skipped |

### Read the JSON output

With `--format json`, linkcheck prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the request for that link
- `foundOn`: the page that holds the link

### Use linkcheck in CI

The exit code tells a script whether the site has broken links:

| Exit code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |
