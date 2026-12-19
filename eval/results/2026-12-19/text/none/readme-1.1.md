````markdown
## Install and use

`linkcheck` crawls a website from a starting URL and reports every link that returns an HTTP error or times out.

### Install

You need Node.js 20 or later.

```sh
npm install -g linkcheck
```

### Check a site

Give `linkcheck` the URL to start from:

```sh
linkcheck https://example.com
```

It follows links up to 3 levels deep and checks only links on the same domain. It prints a line for each broken link it finds.

### Options

```
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Default | Effect |
| --- | --- | --- |
| `--depth N` | `3` | Follows links at most `N` levels deep from the starting URL. |
| `--timeout SECONDS` | `10` | Treats a request as failed if it takes longer than this. The limit applies to each request separately. |
| `--format text\|json` | `text` | Sets the output format. |
| `--external` | off | Also checks links to other domains. Without this flag, `linkcheck` skips them. |

For example, to check two levels deep, include links to other sites, and allow 30 seconds per request:

```sh
linkcheck https://example.com --depth 2 --external --timeout 30
```

### JSON output

With `--format json`, `linkcheck` prints one object per broken link. Each object has these fields:

- `url`: the broken link.
- `status`: the HTTP status the link returned.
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

Because of these codes, you can use `linkcheck` as a CI step. The step fails when the site has a broken link.

### Crawling behavior

`linkcheck` respects `robots.txt` and skips the pages it disallows. It also sends at most 4 requests per second to any one host.
````
