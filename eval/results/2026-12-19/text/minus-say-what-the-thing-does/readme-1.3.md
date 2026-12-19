## Install and use

1. Install linkcheck with npm, on Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the start page of your site:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck lists each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect |
|---|---|
| `--depth N` | Sets how many links deep linkcheck follows from the start page (default: 3) |
| `--timeout SECONDS` | Sets the time limit per request (default: 10) |
| `--format text\|json` | Lets you choose a text or a JSON report |
| `--external` | Checks links to other domains as well (skipped by default) |

### Exit codes

| Code | Meaning |
|---|---|
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

### JSON report

`--format json` prints one object per broken link, with these fields:

| Field | Content |
|---|---|
| `url` | The broken link |
| `status` | The result of the request |
| `foundOn` | The page holding the link |

### Load on the site

- linkcheck follows the rules in `robots.txt`.
- linkcheck sends a few requests per second at most to each host.
