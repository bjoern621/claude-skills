## Install and use

Install `linkcheck` with npm, on Node.js 20 or newer:

```sh
npm install -g linkcheck
```

### Check a site

Run `linkcheck` with the URL to start the crawl from:

```sh
linkcheck https://example.com
```

- linkcheck lists each link that returns an HTTP error or times out.
- It skips links to other domains unless you pass `--external`.
- It follows the rules in each site's `robots.txt`.
- It limits the requests to one host to a few per second.

### Change the crawl

Options follow the URL:

```sh
linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]
```

| Option | Effect | Default |
| --- | --- | --- |
| `--depth N` | Follows links up to `N` steps away from the start page | 3 |
| `--timeout SECONDS` | Gives up on a request after `SECONDS` | 10 |
| `--format text\|json` | Lets you choose a text or a JSON report | |
| `--external` | Checks links to other domains as well | Off |

### Read the report in a script

`--format json` prints one object per broken link, with these fields:

| Field | Holds |
| --- | --- |
| `url` | The broken link |
| `status` | The status of the failed request |
| `foundOn` | The page that holds the link |

### Fail a CI job on broken links

linkcheck exits with a code that a CI job can test:

| Exit code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |
