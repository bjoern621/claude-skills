## Install and use

Install linkcheck with npm (requires Node.js 20 or newer):

```sh
npm install -g linkcheck
```

Pass the URL where the crawl should start:

```sh
linkcheck https://example.com
```

linkcheck prints each link that returns an HTTP error or times out.

### Options

```
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | What it lets you set | Without the option |
| --- | --- | --- |
| `--depth N` | How many links deep linkcheck follows | 3 links deep |
| `--timeout SECONDS` | How long each request may take | 10 seconds |
| `--format text\|json` | Plain text or JSON output | Plain text |
| `--external` | Whether links to other domains get checked | Skips other domains |

With `--format json`, linkcheck prints one object per broken link:

- `url`: the broken link
- `status`: the HTTP error, or the timeout
- `foundOn`: the page that holds the link

### Exit codes

Use the exit code to fail a CI job on broken links:

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command line holds a usage error |

### Load on the crawled site

- linkcheck follows the rules in the site's `robots.txt`.
- linkcheck sends a few requests per second to one host at most.
