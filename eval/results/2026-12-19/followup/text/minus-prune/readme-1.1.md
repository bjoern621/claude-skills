## Install and use

Install `linkcheck` with npm. It needs Node.js 20 or later:

```sh
npm install -g linkcheck
```

To check a site, pass the URL to start the crawl from:

```sh
linkcheck https://example.com
```

`linkcheck` lists each link that returns an HTTP error or times out.

### Options

| Option | Default | Effect |
| --- | --- | --- |
| `--depth N` | `3` | Follows links up to `N` levels deep from the start URL. |
| `--timeout SECONDS` | `10` | Gives up on a request after `SECONDS`. |
| `--format text\|json` | `text` | Prints the report as text or as JSON. |
| `--external` | off | Checks links to other domains too. |

### Read the report as JSON

Add `--format json` to get one object per broken link, with these fields:

- `url`: the broken link
- `status`: why the link failed, either its HTTP status or a timeout
- `foundOn`: the page that holds the link

### Fail a CI job on broken links

Run `linkcheck` as a step of the job. Its exit code tells the result:

| Exit code | Meaning |
| --- | --- |
| `0` | Every link works. |
| `1` | At least one link is broken. |
| `2` | The command line holds a usage error. |

### Crawl load

- `linkcheck` follows the rules in the site's `robots.txt`.
- It limits how many requests it sends to each host per second.
