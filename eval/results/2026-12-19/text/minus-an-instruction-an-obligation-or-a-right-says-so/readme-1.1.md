## Install and use

1. Install linkcheck with npm. It needs Node.js 20 or later:

   ```sh
   npm install -g linkcheck
   ```

2. Run it on the page to start from:

   ```sh
   linkcheck https://example.com
   ```

   linkcheck follows the links on the site and lists each link that returns an HTTP error or times out.

### Options

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to N links away from the start page (default: 3) |
| `--timeout SECONDS` | Counts a request as timed out after SECONDS seconds (default: 10) |
| `--format text\|json` | Prints the report as plain text or as JSON |
| `--external` | Checks links to other domains as well. Without it, linkcheck skips them. |

### JSON output

`--format json` prints one object per broken link:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The error that the link returned |
| `foundOn` | The page that contains the link |

### Exit codes

A script or a CI job can read the result from the exit code:

| Code | Meaning |
| --- | --- |
| `0` | Every link works |
| `1` | At least one link is broken |
| `2` | The command has a usage error |

### Load on the checked site

- linkcheck follows the rules in `robots.txt`.
- linkcheck sends a few requests per second to each host at most.
