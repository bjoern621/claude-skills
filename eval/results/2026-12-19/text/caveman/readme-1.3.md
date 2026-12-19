## Install and use

### Install

Install linkcheck with npm (requires Node.js 20 or later):

```sh
npm install -g linkcheck
```

### Check a site

Run linkcheck with the start URL to list each link that returns an HTTP error or times out:

```sh
linkcheck https://example.com
```

### Options

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to N levels deep from the start URL | 3 |
| `--timeout SECONDS` | Gives up on a request after SECONDS | 10 |
| `--format FORMAT` | Lets you print the report as `text` or `json` | |
| `--external` | Checks links to other domains as well | Off: links to other domains get skipped |

### Use it in a script

linkcheck exits with one of these codes:

| Code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |

With `--format json`, linkcheck prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

- `url`: the broken link
- `status`: the status of the failed request
- `foundOn`: the page that holds the link

### Load on the site

- linkcheck follows the site's `robots.txt`.
- linkcheck sends at most 4 requests per second to one host.
