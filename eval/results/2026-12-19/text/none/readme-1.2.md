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

`linkcheck` follows links up to three levels deep and prints each broken link it finds. It checks only links on the same domain unless you add `--external`.

### Options

```text
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Default | Effect |
| --- | --- | --- |
| `--depth N` | `3` | Follows links at most `N` levels deep from the starting URL. |
| `--timeout SECONDS` | `10` | Treats a request as failed if it takes longer than this. The limit applies to each request separately. |
| `--format text\|json` | `text` | Sets the output format. |
| `--external` | off | Also checks links to other domains. |

For example, to check two levels deep, give each request 5 seconds and include links to other sites:

```sh
linkcheck https://example.com --depth 2 --timeout 5 --external
```

### JSON output

With `--format json`, `linkcheck` prints one object per broken link. Each object has these fields:

- `url`: the broken link.
- `status`: the HTTP error the link returned, or the timeout.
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

This lets you fail a CI job when a site has broken links:

```sh
linkcheck https://example.com || exit 1
```

### Crawling politely

`linkcheck` respects `robots.txt` and skips pages it disallows. It sends at most 4 requests per second to any one host, so a large site can take a while to check.
````
