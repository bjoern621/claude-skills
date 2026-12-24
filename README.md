# claude-skills

Serves personal Claude Code skills as a plugin marketplace.

## Repositories

- `bjoern621/claude-skills`, public: the finished plugin, one commit per release.
  Claude Code installs from here.
- `bjoern621/claude-skills-source`, private: the work on the skills, with the tests and the judged texts behind the rules.

## Plugins

`bjoern`: chat replies, writing conventions and their upkeep from feedback, pull request shape, merge request review rounds, follow-up work, autonomous runs and sending files through PeerDrop.
Ships the skills below and a reminder hook that runs on each prompt and each file edit.
A start hook puts `responding` into each new session and subagent and again after a compaction.
At the start of a session, a hook names each `CLAUDE.md` that passes its budget, and the sum of all that load, so that the agent trims them in that session.
A second hook holds each distinct `git commit` once per session, until the message has been checked against its sources.
It runs the pattern check of `writing-style` on the message of a commit made with `-m` or `-F` and denies every attempt while a `fix` hit stands.
A third hook runs the pattern check on each file that Write or Edit changes and hands the `fix` hits on the lines written back to the agent.

`responding`: what a chat reply claims, at which level and checked against what.
A claim about a system names who acts and who waits.
A proposal gets walked through the product's use cases first.
Rules: [skills/responding/SKILL.md](skills/responding/SKILL.md).

`writing-style`: style for comments, docs, commit bodies and text on screen.
Rules: [skills/writing-style/SKILL.md](skills/writing-style/SKILL.md).
Docs pages, READMEs, ADRs, reports and changelogs: [skills/writing-style/docs.md](skills/writing-style/docs.md).
Comments, tests and messages: [skills/writing-style/comments.md](skills/writing-style/comments.md).
Text on screen: [skills/writing-style/interface.md](skills/writing-style/interface.md).
Pattern check for the rules that a match can find: [skills/writing-style/scripts/style-check.sh](skills/writing-style/scripts/style-check.sh).
A check that a rewrite kept every number, negation, quote and link of its draft: [skills/writing-style/scripts/preserve-check.sh](skills/writing-style/scripts/preserve-check.sh).
Passages that the user wrote or approved, one per kind of text: [skills/writing-style/examples.md](skills/writing-style/examples.md).

`writing-feedback`: turns the user's judgement of a text or a chat reply, bad or good, into an edit of `writing-style` or `responding`.
Fixes the text in its source, stores the judged text with the verdict and releases the plugin.
Steps: [skills/writing-feedback/SKILL.md](skills/writing-feedback/SKILL.md).

`pull-request`: shape of a pull request, merge request or issue.
One change per title, the issue link first, the shortest description that carries the change and a picture for every visible change.
Steps: [skills/pull-request/SKILL.md](skills/pull-request/SKILL.md).

`address-mr`: one review round on a GitLab merge request, invoked as `/address-mr <merge request>`.
Triages every open thread, note and suggestion, pushes the fixes that hold up and replies on each thread.
Declined threads stay open for the author.
Needs `glab` logged in to the merge request's host.
Steps: [skills/address-mr/SKILL.md](skills/address-mr/SKILL.md).

`follow-up`: works the items that a finished task left open, once the user picks some or all of them.
Keeps the items that need the task's context in the main thread.
Hands each other item to a background subagent with a short brief and relays its questions to the user.
Steps: [skills/follow-up/SKILL.md](skills/follow-up/SKILL.md).

`peerdrop-send`: sends files and folders to a PeerDrop token from the terminal.
Runs `task send` of the PeerDrop repository, which drives the PeerDrop page in a headless Chromium.
The receiver accepts the offer on their own device.
Steps: [skills/peerdrop-send/SKILL.md](skills/peerdrop-send/SKILL.md).

`fullauto`: a long autonomous run over a backlog, started by saying "fullauto".
The main thread coordinates, stays reachable and reports, while background subagents fix blockers and work tickets to merged merge requests inside the user's grant.
Steps: [skills/fullauto/SKILL.md](skills/fullauto/SKILL.md).

`full-send`: `fullauto` with the widest grant and no questions, started by saying "full send".
Merges every merge request and works every open item and follow-up.
Releases and deploys where the project's docs describe how.
Picks between options itself and writes the reason into the merge request.
Asks only for what no grant covers, such as a password, money or a message to another person.
Lists those items in its closing report.
Steps: [skills/full-send/SKILL.md](skills/full-send/SKILL.md).

## Use in a repository

`.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "bjoern-skills": {
      "source": {
        "source": "github",
        "repo": "bjoern621/claude-skills"
      }
    }
  },
  "enabledPlugins": {
    "bjoern@bjoern-skills": true
  }
}
```
