---
name: writing-feedback
description: Turns the user's judgement of a text or a chat reply into a lasting edit of writing-style or responding. Load when the user shows a text and judges it, asks whether it reads as AI-written, shows frustration with its wording or offers it as a sample of good writing, said outright or implied. Load it as well when the user misreads a chat reply, asks a question a second time or makes the agent take back a recommendation. The text may come from an agent, a person or another project.
---

# Writing feedback

Each report sharpens `writing-style`, or `responding` for a chat reply, until their rules and examples converge into one style.
A chat reply makes a report once the user misreads it, asks the same question again or makes the agent take back a recommendation.
A report contains a text, bad or good, and the user's verdict on it.
Who wrote the text plays no role: an agent's comment, a colleague's README and a paragraph pasted from elsewhere count the same.

Skills repository: `~/git/claude-skills` (`github.com/bjoern621/claude-skills-source`, private).
Each release gets copied into `github.com/bjoern621/claude-skills`, the public repository that every install reads.
Its changes go to `main`, get pushed and get released without asking.

## 1. Name the patterns

Collect the text, the user's words about it and where it appears.
Read the text sentence by sentence against `writing-style` in `~/git/claude-skills`, since the copy that the session loaded may be older.
A chat reply gets read against `responding` as well, which the session already has.
Name each pattern as a shape that recurs beyond this text, with the phrase that shows it.
"Hangs a rejected option off the fact: 'never a branch'" names a pattern.
"Sounds stiff" names none.
A good sample yields the patterns that it gets right, in the same form.
Where you cannot name a pattern, ask the user which part grates.

Done when each pattern has a name, a quote and a one-line fix.

## 2. Fix the text in its source

Look for the text with `rg -F` on a distinctive phrase, in the working directory's repository and in the repositories that this session edited for the same work.
The search goes no further: no search across `~` or `/`.
- Found there: rewrite the whole comment block or paragraph under `writing-style` and commit it under that repository's rules.
- Found elsewhere, found nowhere, or in a project unrelated to the current work: leave it.
  The rewrite goes into the reply.
- A good sample: leave it as it is.
- A chat reply is part of the conversation: the rewrite goes into the next reply.

## 3. Hand the skill work to the background

Steps 4 to 8 run in a background subagent, so the conversation goes on.
Its brief: the report verbatim, the originals of step 4 as files in the scratchpad, the patterns from step 1, where the text appears and the path of this file, whose steps 4 to 8 it follows.
A question from step 6 comes back as the subagent's result.
The main thread asks the user, then resumes the subagent with the answer through `SendMessage`.
A result naming changed rules sends the main thread to read them in `~/git/claude-skills` before its next text, since the running session keeps the version that it loaded.

## 4. Record the case

One folder per report in `raw-data/`, named `<YYYY-MM-DD>-<slug>/`, for a bad text and a good one alike.
The originals go in unedited, so that a later change of the rules can read and test them again:
- `message.md`: the user's message with the verdict.
- `reply.md`: the chat reply that the user judged.
- The judged text under its own name: the transcript of a video, the pasted page, the screenshot, the page as it stood before the fix.
  A video leaves its picture as still frames, since the file itself runs into megabytes.

A password, a token or a key becomes `[removed]`, and the names of strangers stay out.

`README.md` beside them records the report.
Step 5 fills in the cause of each pattern:

```markdown
---
date: 2026-11-07
verdict: bad
source: screen-sharing flake.nix:4  # or "pasted" for a text without a known place
---

## Verdict
<the user's words, quoted>

## Text
<verbatim, trimmed to the sentences that show the patterns>

## Patterns
- <name>: "<quote>". Rule: <page> "<its heading or bold lead, as written>", or "none". Cause: <row from step 5>.

## Rewrite
<the text under writing-style or responding; a good sample leaves this out>

## Files
- `<file>`: <what it is, where it comes from and which part the verdict concerns>
```

Of the `writing-style` pages, `examples.md` alone names a report, as the source of a sample.
It links none, since the public repository leaves `raw-data/` out.
The folder costs a writing session nothing.
A bad case whose pattern a section of `writing-style` or `responding` names also gets a task in `eval/cases/tasks/` and an entry in `eval/cases/objections.json`.
The task copies the header lines of a task of the same kind in `eval/tasks/`, such as `kind` and the `ext` of a comment task.
The keys of its objections take the section names that `node eval/eval.mjs sections` prints.
The next run of `eval/plan-cases.sh` then measures whether that section stops the pattern.

## 5. Find why the rules let it through

Look up each pattern in `skills/responding/SKILL.md` and in `writing-style`: `SKILL.md`, the page for the kind of text, `reference.md` and `examples.md`.
A rule that a prune deleted counts as no rule: `git log -S '<phrase>' -- skills` finds it and the commit that took it out.
A hit on a rule of another class counts as no hit.
Then pick the cause:

| Cause | Sign | Fix |
|---|---|---|
| Uncovered | No rule names the pattern | A rule stating the class that the case belongs to, in the section where that class belongs. A deleted rule comes back in the shortest form that fixes the case |
| Narrow | A rule aims at it, but its listed forms miss this one | Widen the rule to the shape behind its forms |
| Ambiguous | The rule reads two ways or lacks a case | Reword it, with a Bad and Good pair in the shape of this case |
| Buried | The rule is far from where a writer of this kind of text looks | Move it up, or into the page for that kind |
| Conflict | Another rule or example pulls the other way | Step 6 |
| Hard to see | The rule reads clearly, but a long page hides the shape from a reader | A pattern in `skills/writing-style/scripts/style-check.sh`, with a line that shows it in a fixture under `scripts/tests/` and its hit in `expected.txt` |
| Held | A fresh reader with the skill fixes the pattern unprompted | None: leave the rule as written and keep the case as a regression check |

A covered pattern gets tested before it counts as a miss.
A fresh subagent gets the rule files and the case text alone, and rewrites the text.
The rule files are `skills/responding/SKILL.md` and the `writing-style` files, or `skills/responding/SKILL.md` alone for a chat reply.
For a chat reply, the case text contains the user's question and the facts behind the reply, without the reply or the verdict.
The subagent writes the reply.
Its brief names the repository copies of `responding` and `writing-style` as the ones that apply and bars the Skill tool, since the start hook and the Skill tool hand it the installed versions.
Its brief bars every other file, the source repository included, since that repository may already contain the fix: a checker on 2026-12-11 read the fixed tooltip there.
Its brief states the facts behind the text in the terms of their source, such as the names in the code, since a brief in plain words hands it the fix.
A text without a known source gives its facts in its own words.
A pattern that it fixes unprompted takes the cause Held, since the skill already has a rule for it and the writer went without.
A repeat of a recorded case first checks the plugin version under the writer's skill path in `~/.claude/plugins/cache`.
An install older than the rule makes the repeat a stale session.
A pattern that it leaves in place counts as a miss, whoever wrote the text, and takes a cause from the other rows.
`node eval/eval.mjs misses` counts the misses in `raw-data/` per rule.
It also lists each quoted name that no page holds, such as a rule that a prune deleted.
A rule with several misses moves up in its section or gets shorter.
A long section around it gets cut.
A good sample confirms rules and gives them anchors.

## 6. Settle a contradiction

Read the whole skill around a clash before calling it one: the section, its examples, its `reference.md` entry and the cases that cite it.
- One sentence pulls against a direction that the rest follows: that sentence has the defect.
  Rewrite it to match.
- The skill states both directions in earnest: ask the user.
  Quote both rules and the case, and recommend one.

Once settled, rewrite every section that stated the losing direction, as a whole.
A point edit beside an untouched paragraph leaves the clash for the next reader.

## 7. Edit the rules

A report edits `writing-style` or `responding` only for a pattern that missed, or for a good sample that anchors a rule lacking one.
A report whose patterns all held goes to step 8 with its case alone.

A rule states the class of problem at the level where it applies, so that the next instance in another product falls under it as well.
The case gives it the example, in a sentence of the rule's own making.
A rule worded at the level of its incident (one word, one tool, one screen) gets widened to the class before it ships.
A rule worded so wide that no reader can test a text against it gets its case.

Each edit rewrites the section that it touches as a whole.
The new point first looks for a rule that it widens or replaces, then merges into existing sentences, and adds a line last.
A rule in the touched section that is worded at incident level gets widened or cut in the same edit.
A rule that the new one makes stale gets rewritten or deleted, never left beside it.
Each rule has one place:
- `skills/responding/SKILL.md`: a chat reply, and the rules on the reader that every text shares
- the `SKILL.md` of `writing-style`: every text in a repository or on screen
- the kind's page: that kind
- `reference.md`: edge cases and tells

A good sample becomes a Good line beside a rule that lacks an anchor.
Otherwise it is kept in `raw-data/`.
The rules that the cases show missed most often lead their section.
`SKILL.md` of `writing-style` must stay under 220 lines, so every addition there merges or replaces another line.
`skills/responding/SKILL.md` must stay under 60 lines, since its start hook puts it into every session.

Then a fresh subagent checks the edit.
It gets the rule files of step 5 and the case texts alone, without patterns or rewrites, under the same bar on every other file.
A Bad and Good pair quoting a case gives that case away, so the pair takes a sentence of its own making.
It rewrites each bad case and judges each good one.
It covers the new case and every case naming a rule that the edit touched, or all cases while `raw-data/` contains fewer than 20.
A bad case left unfixed or a good one flagged sends the edit back for another pass.

## 8. Commit, push, release, update

In `~/git/claude-skills`:
1. Run `bash skills/writing-style/scripts/tests/run.sh` and `bash eval/plan-cases.sh <scratch-dir> --dry-run`.
   Both must exit 0: a fixture hit off `expected.txt` fails the first, a section in `eval/cases/objections.json` that no skill has fails the second.
2. Stage by name and commit the case and the edits as one commit.
   The body names the case and the cause, the way earlier commits in `git log` do.
3. `git pull --rebase origin main && git push origin HEAD:main`, since parallel agents push to `main` as well.
   A commit with a case alone stops here: the plugin behaves the same, so no release or update follows.
4. Release with `nix shell nixpkgs#go-task nixpkgs#gh --command task release PART=<part> NOTES=<file> --yes`: `minor` for a new rule, page or skill, `patch` otherwise.
   Neither `task` nor `gh` is on the agent's `PATH`.
   The task picks the next tag from the tags on `origin` and creates the GitHub release on `main`.
   The notes follow the previous release (`task notes`): `## Added`, `## Changed`, `## Removed` and `## Fixed`, one bullet per rule change since the previous tag.
   The task refuses a tree with changes, untracked files included.
   An untracked file of a parallel agent, such as its case, waits for that agent's commit, untouched by a stash or a staging of yours.
5. Publish it with `nix shell nixpkgs#go-task nixpkgs#gh --command task publish`.
   The task copies the plugin of the newest release into the public repository.
   Every install stays on the old rules until this ran.
6. Update the local install:
   ```
   claude plugin marketplace update bjoern-skills
   claude plugin update bjoern@bjoern-skills -s user
   ```
   Each project scope of `bjoern@bjoern-skills` in `~/.claude/plugins/installed_plugins.json` takes the same update with `-s project`, run from its `projectPath`.
   A scope whose `projectPath` no longer exists gets skipped and named in the report.
   A running session loads the new version after a restart.

The report names the patterns and their causes, the rules changed or that every pattern held, the source fix (path and commit) or why the text was left as is, the release tag and URL, and the commit that the local install now has.
