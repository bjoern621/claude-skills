kind: readme

Write the README section "Install and use" for `linkcheck`, a small command-line tool.

Facts about the tool:
- It crawls a website, starting at a URL such as `https://example.com`, and reports every link that returns an HTTP error or times out.
- Install: `npm install -g linkcheck`. Needs Node.js 20 or later.
- Usage: `linkcheck <url> [--depth N] [--timeout SECONDS] [--format text|json] [--external]`.
- `--depth` limits how many links deep it follows (default 3). `--timeout` applies per request (default 10). `--external` also checks links to other domains, which it skips by default.
- It exits with code 0 when every link works, 1 when at least one link is broken and 2 on a usage error.
- It respects `robots.txt` and sends at most 4 requests per second to one host.
- The JSON format prints one object per broken link with the fields `url`, `status` and `foundOn`.

Reply with the Markdown section alone.
