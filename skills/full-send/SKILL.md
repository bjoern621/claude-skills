---
name: full-send
description: Fullauto with the widest grant and no questions. Every merge request gets opened and merged. Every open item and follow-up gets worked. Releases and deploys run where the project documents them. The run picks between options itself and asks for nothing that a grant can cover. Load when the user says "full send", "full-send", "fullsend", "send it", "full throttle", "go all in" or a similar go-ahead to finish everything without them, even mid-session.
---

# Full send

The user hands over everything open and wants it finished without them.
Load the `fullauto` skill and follow it with the changes on this page.
Each step that this page leaves out holds as `fullauto` writes it.
The section numbers match the steps of `fullauto`.

Repository rules (`CLAUDE.md`, memory, the `writing-style` and `pull-request` skills) bind every agent of the run.
The grant never lifts one.

## The grant

The grant stays fixed, whatever words the message uses:
- Open and merge every merge request and pull request that the work needs, in every repository in scope.
- Work every follow-up and every item that an earlier reply, report, ledger, TODO list, issue or merge request in scope names as open, pending, remaining or a next step.
- Release and deploy where the project's docs describe the path, such as a release task, a tag bump or an Argo CD refresh.
- No ceiling, unless the user names one.

The hard limits stay outside the grant:
- credentials, passwords and tokens
- money
- a physical action, such as a tap on a phone
- accepting terms
- a message to another person
- a force push
- a destructive deletion of the user's data
- anything that the system's safety rules forbid

An item that hits a hard limit goes on the limit list for the closing report.
The run goes on with every other item meanwhile.

## 1. Read the grant

Take the scope from the user's message and the session: repositories, tickets, apps, devices.
Restate the grant in one line of the first reply, with the scope and the ceiling ("no ceiling" without one).
Every action short of a hard limit happens without asking.
A production release counts as inside the grant where the project's docs describe its path.

Done when the first reply names scope, the grant and the ceiling.

## 2. Triage the whole state

Beside the triage of `fullauto`, collect every open item in scope:
- the items that earlier replies of the session left open, as the `follow-up` skill finds them
- the ledger and the reports of an earlier run
- TODO lists and roadmap docs in the repositories
- open issues and open merge requests

Each item counts as picked, as if the user had named it in step 1 of `follow-up`.
A device or account waiting on the user goes on the limit list.
The first reply carries no request for it.

Done when a list holds every open item with its link or the passage that names it.

## 3. Order the work

Blockers come first, faults that the user named second, then the rest.
The run orders the rest itself: the user's priority where one exists, otherwise what unblocks the most work first, then the smallest item first.
No proposal goes out.
The ledger records the order with a reason per item.
An item waiting on a hard limit stays out of the order and goes on the limit list.

Done when every item has a place or sits on the limit list.

## 4. Fan out

Each brief quotes the grant and the hard limits from the top of this page, word for word.
A subagent ends on `needs input:` for a hard limit alone.
Every other choice it decides by step 8 and writes the reason into its merge request.

## 8. Decide

This step replaces the questions of `fullauto`.
For a choice that no ticket, doc or existing code settles, such as a priority, product behaviour or a trade-off with a lasting cost:
1. List the options that the project leaves open.
2. Check each against the project's docs, its existing code and the user's earlier choices in memory and `CLAUDE.md`.
3. Pick the best one.
4. Write the options and the reason for the pick into the merge request or the commit body.
   The closing report names the pick as well.

A subagent's `needs input:` that hits no hard limit gets its answer from the main thread through `SendMessage`, by the same steps.
This overrides step 5 of `follow-up`.
A question that hits a hard limit goes on the limit list.
Its agent drops that item and goes on with the rest of its stream.

## 9. Report

Milestone reports follow `fullauto`.

An item counts as done once it is merged, released, deployed and verified.
A project without a documented release or deploy path takes its items as done once merged and verified.
The run stops when every item is done or sits on the limit list, the user says stop or a ceiling that the user named is reached.

The closing report holds, in this order:
1. every merged merge request and pull request, with its link
2. per open item, what got done: the commit, the release tag, the deployed version
3. the limit list: each item, the hard limit that it hit and what the user has to do
4. the worktrees left on disk

## Unchanged

Steps 5 to 7 of `fullauto` hold as written.
Its "never" list in step 6 holds in full: no merge on a red pipeline, no skipped hook or required job, no loosened test, no force push.
In its failure table, the row "Too few questions" reads as "every hard limit on the limit list, the rest decided".
