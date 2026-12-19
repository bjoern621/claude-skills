## Install and use

Install linkcheck with npm (requires Node.js 20 or newer):

```sh
npm install -g linkcheck
```

To check a site, pass the URL that the crawl starts at:

```sh
linkcheck https://example.com
```

- linkcheck follows the links on each page it reaches.
- It reports each link that returns an HTTP error or times out.

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Limits how many links deep linkcheck follows | 3 |
| `--timeout SECONDS` | Sets the time limit for each request | 10 |
| `--format text\|json` | Prints the report as text or as JSON | |
| `--external` | Checks links to other domains as well | Off |

To check a site two links deep and get JSON:

```sh
linkcheck https://example.com --depth 2 --format json
```

### JSON output

linkcheck prints one object per broken link, with these fields:

- `url`: the broken link
- `status`: the result of the failed request
- `foundOn`: the page that holds the link

### Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | Usage error |

To fail a CI job on a broken link, run linkcheck as a step of the job.

### Load on the checked site

- linkcheck follows the site's `robots.txt`.
- linkcheck sends a few requests per second at most to each host.
