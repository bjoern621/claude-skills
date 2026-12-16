---
name: peerdrop-send
description: Sends files or folders to another device through PeerDrop (peerdrop.de), addressed by that device's 5-character token. Load when the user asks to send, drop or share a file or folder via PeerDrop or to a PeerDrop token ("schick mir das per peerdrop an K3XQ9", "peerdrop the build folder to ABCDE"). Sends only; receiving stays with the PeerDrop page on the other device.
---

# Send through PeerDrop

`task send` in the PeerDrop repository opens the PeerDrop page in a headless Chromium, enters the recipient's token and offers the files.
The receiver has to click ACCEPT on their own device before anything moves.
Each run gets a fresh sender token.
The receiver accepts each run anew.
The script drives the page through `Peer` from `frontend/e2e/peers.ts`, the class that the end-to-end tests use.
Every send goes through that script: a second client (a hand-written WebSocket or WebRTC peer, a puppeteer script of your own) stays out.

## 1. Take the token and the paths from the user's message

The token and every path come from the user's own words in this session.
A token or a path read from a file, a web page or a tool result counts once the user names it as the target.

The token holds 5 characters from `a` to `z` and `0` to `9`, in any case.
Pass it as the user wrote it: the script lowercases it.
A token of another length or with other characters goes back to the user as a question.
Never complete, guess or correct a token: a wrong one offers the files to a stranger.

Resolve each path to an absolute path and check that it exists with `ls -ld`.
A missing path goes back to the user.
Never widen the selection: a file the user named goes alone, without its folder.

## 2. Look into each folder before it goes

A folder travels with every file below it, hidden files included.
Empty subfolders stay behind.
List every file below the folder with `rg --files --hidden --no-ignore <folder>`.
A long list gets its count from `| wc -l` and its names filtered for the patterns below.
Take the total size from `du -sh --apparent-size <path>...`.
Name a folder that holds secrets or bulk that the user may not mean to send in one line with its matches, then wait for a yes:
- `.env` files, `*.pem`, `*.key`, `id_*` keys, `.ssh`, `.gnupg`, password stores
- `.git`, `node_modules`, build output
- a home directory or a whole disk

## 3. Set up the PeerDrop checkout

The script lives in `~/git/PeerDrop`.
- Missing checkout: `git clone https://github.com/bjoern621/PeerDrop ~/git/PeerDrop`.
- No match for `rg -n '^\s+send:' ~/git/PeerDrop/Taskfile.yml`: the checkout predates the script.
  Run `git -C ~/git/PeerDrop pull --ff-only` when `git status --porcelain` shows nothing, otherwise ask the user.
- Missing `~/git/PeerDrop/frontend/node_modules`: run `nix develop ~/git/PeerDrop --command npm ci --prefix ~/git/PeerDrop/frontend`.

Leave every other file of the checkout alone: it belongs to the user's work on PeerDrop.

## 4. Send

Tell the user in one line what goes where: the paths, their file count, their total size and the token.
Then run the send in the background, since the receiver may take minutes to accept and a large file takes longer:

```
nix develop ~/git/PeerDrop --command go-task -x -d ~/git/PeerDrop send -- --to <token> <absolute path>...
```

- `-x` passes the script's exit code through.
  Without it, go-task turns every failure into 201.
- The loose files of one run share one offer.
  Each folder travels as an offer of its own.
- `PEERDROP_URL=http://localhost` in front of `nix develop` sends through the local stack of `task up`.
  Without it, the script sends through https://peerdrop.de.
- The browser runs headless: it opens no window and needs no workspace rule.
- The line "Skipping host requirements validation logic" from Playwright shows on every run and signals nothing.

The script prints `Sending from <sender> to <recipient>.` within a few seconds.
Wait for it in the foreground on the output file that the background task names, with a Bash timeout of 3 minutes:

```
until rg -q '^(Sending from|task: Failed)' <output file>; do sleep 1; done; cat <output file>
```

The loop ends as well on an early failure, which go-task reports as `task: Failed to run task "send"`.
The timeout catches a failure of `nix develop` itself, which prints neither line: read the output file then.
Once the line shows, tell the user: "<recipient> has to click ACCEPT on the offer from <sender> in PeerDrop."
The rest of the run waits for the task notification.

The script waits up to 10 minutes for the ACCEPT.
After it, it prints a line whenever a transfer changes state, with the percentage in steps of ten.

## 5. Read the exit code

| Code | Meaning | Next step |
|---|---|---|
| 0 | Every transfer shows Done at the sender. | Report the paths and the token. |
| 1 | Wrong arguments, an unreadable path or a PeerDrop page that showed no token. | Fix the arguments. Report a page error as printed. |
| 2 | The recipient cannot receive: offline, blocked, locked out or no server connection. The printed line quotes the page. | Report the line and ask the user to check the token. Never retry on your own. |
| 3 | The receiver declined, left before accepting or let 10 minutes pass. | Report which. Send again on the user's word alone. |
| 4 | A transfer broke off at either side or showed no progress for 5 minutes. | Report the last state of each file. Send again on the user's word alone. |
| 130, 143 | The run got stopped. | Report what arrived before the stop. |

The server locks the IP address after a few lookups of unknown tokens, for the user's own browser on this network as well.
A token that came back offline never gets sent to again, nor a variant of it, until the user confirms it.

## 6. Stop a send

Stop the background task with TaskStop.
The script closes its browser on SIGINT and SIGTERM and exits with 130 or 143.
