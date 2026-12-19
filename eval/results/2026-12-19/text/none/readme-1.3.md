````markdown
## Install and use

`linkcheck` crawls a website from a starting URL and reports every link that returns an HTTP error or times out.

### Install

`linkcheck` needs Node.js 20 or later. Install it globally with npm:

```sh
npm install -g linkcheck
```

### Check a site

Pass the URL to start from:

```sh
linkcheck https://example.com
```

`linkcheck` follows links up to three levels deep and lists each broken link it finds. By default it checks only links on the same domain as the starting URL.

### Options

```text
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Default | Effect |
| --- | --- | --- |
| `--depth N` | `3` | Follows links at most `N` levels deep from the starting URL. |
| `--timeout SECONDS` | `10` | Gives up on a request after this many seconds and reports the link as timed out. The limit applies to each request separately. |
| `--format text\|json` | `text` | Sets the output format. |
| `--external` | off | Also checks links to other domains, which are skipped by default. |

For example, to crawl five levels deep, allow 30 seconds per request and include links to other domains:

```sh
linkcheck https://example.com --depth 5 --timeout 30 --external
```

### JSON output

With `--format json`, `linkcheck` prints one object per broken link. Each object has these fields:

- `url`: the broken link.
- `status`: the result of the request.
- `foundOn`: the page that contains the link.

```sh
linkcheck https://example.com --format json
```

### Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Every link works. |
| `1` | At least one link is broken. |
| `2` | The command was used incorrectly, for example with an unknown option. |

You can use these codes to fail a CI job when a site has broken links:

```sh
linkcheck https://example.com || exit 1
```

### Crawling politely

`linkcheck` follows the rules in each site's `robots.txt`. It also sends at most four requests per second to any one host, so checking a large site can take a while.
````
