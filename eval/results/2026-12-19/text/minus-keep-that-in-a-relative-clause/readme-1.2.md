## Install and use

### Install

linkcheck needs Node.js 20 or later.

```sh
npm install -g linkcheck
```

### Check a site

Run linkcheck with the URL to start from:

```sh
linkcheck https://example.com
```

- linkcheck lists each link that returns an HTTP error or times out.
- It follows links on the same domain and skips links to other domains.
- It honours `robots.txt`.
- It sends a few requests per second at most to one host.

### Options

| Option | Effect |
| --- | --- |
| `--depth N` | Follows links up to N levels deep from the start URL (default: 3) |
| `--timeout SECONDS` | Fails each request that takes longer than this (default: 10) |
| `--format text\|json` | Lets you choose a text or a JSON report |
| `--external` | Checks links to other domains as well |

### Read the JSON report

With `--format json`, linkcheck prints one object per broken link:

```json
{ "url": "https://example.com/old-page", "status": 404, "foundOn": "https://example.com/blog" }
```

- `url` holds the broken link.
- `status` holds the error.
- `foundOn` holds the page that contains the link.

### Fail a CI job on a broken link

Run linkcheck as a step of the job. The exit code tells the job the result:

| Exit code | Meaning |
| --- | --- |
| 0 | Every link works |
| 1 | At least one link is broken |
| 2 | The command line holds a usage error |
