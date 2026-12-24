# Docs pages

Shape of a docs page, a wiki page, a README, an ADR, a report and a setup or contributing page, above the rules in [SKILL.md](SKILL.md).

## A page

- One question per page.
  The first line names what the page does: "This document describes how to set up a local development environment."
  The diagram, list or table under it answers the question.
  Every section serves it.
  A section answering another question moves to another page.
- One addressee, named in the writer's own notes before writing.
  The page explains what the project owns.
  A tool that the project plugs into gets named and left to its own docs.
- A person reads the page.
  An instruction to an agent and a split of work between agents and people go to the files that an agent executes.
  Keep a sentence on what a tool does.
- Register follows the page.
  A README, a setup page and a contributing page address the reader as "you", in the imperative.
  A design doc says "we" for a choice that the team made.
  Every other page uses the third person.
  A step that the reader takes is written in the imperative on every page.
- Contract vocabulary.
  Routes, config keys, wire message names, config files that the reader edits and the parts named in plain words.
  Leave out source files, functions, types and package paths: the code answers those.
  A page about the code itself (an onboarding map, a package tour) says so in its title.
- A short page.
  People read it in their daily work.
  One screen per section.
- An anchor names a heading or a config key, which survive edits.

## Diagrams, lists and tables

A page of every kind here, a README and an ADR included, contains no paragraph of prose.
Each fact goes in a diagram, a list or a table, under a heading that names the question that it answers.
One lead sentence may open a page or a section, ending on a colon where a diagram, a list, a table or a code block follows it.
A README keeps its line on what the software does and its line on the input, as "A README" below orders them.

- A flow between actors or steps in time takes a diagram:
  - `sequenceDiagram` for actors over time, such as a client, a server and a second device
  - `stateDiagram-v2` for the lifecycle of one thing
  - `flowchart` for parts that feed each other and for a decision tree
  - `erDiagram` for data and its relations
- Facts that a reader compares side by side take a table: a column per option and a row per property, or a row per item and a column per property.
  A table of situations and results belongs on a reference page.
- Independent rules and facts take a bullet list, one point per bullet.
- Steps that the reader takes in order take a numbered list.
- The bullets under a diagram state what the diagram cannot show: a reason, a limit, a rule over every step.
  Leave a step that the diagram draws out of them.
- A figure gets one line on what it shows: the lead sentence above a diagram, the caption below a screenshot or a GIF.
  A notation that the diagram type leaves open gets one more line: "'For all …' in the diagram stands for a loop."
- The rules of SKILL.md on content decide what a diagram draws, such as the start state, the repeated step and the stop of a process.
- A Markdown page on a forge draws its diagrams in Mermaid, which GitHub and GitLab render in place.
  Each diagram gets rendered once with the Mermaid version of the place where it is read, since another version may refuse its syntax or draw it apart.
  Where no renderer of that version runs locally, the preview of the forge settles it.

For example, an upload told as a run of sentences:

```
The uploader splits the file into chunks.
The server stores each chunk and answers with its hash.
The uploader compares the hash and sends a chunk again where the hash differs.
```

takes a diagram, with the limit in a bullet under it:

````
```mermaid
sequenceDiagram
    participant U as Uploader
    participant S as Server
    loop Each chunk of the file
        U->>S: Chunk
        S-->>U: Hash of the stored chunk
        opt The hash differs
            U->>S: Chunk again
        end
    end
```

- The uploader gives up on a chunk after a few tries.
````

A commit body and a PR or MR description keep their own shape: SKILL.md and the `pull-request` skill.

## Steps and snippets

- A setup step opens with the condition that calls for it, then the command, then the result that the reader sees: "Clone the repository, if not done yet:"
- A default names where to change it.
  An alternative names what it costs: "Services started without the debugger skip every breakpoint."
- A snippet opens with its destination as a comment in its own language: `// eslint.config.js`.

## Decisions, reports and requirements

- On a docs page, a decision takes one line.
  The reasoning behind it, the options that lost and every consequence after the first go to the ADR or the commit body.
- An ADR or a report names the options weighed, the one picked and the consequences that it brings.
  The options take a table, a column per option, with a last row naming the verdict on each: "picked", or "loses:" and the drawback that loses it.
  The consequences take bullets under a heading of their own: "The network answers only inside the ICC."
- A report opens on its focus and closes with the next goals.
  It names where the work left the plan and why: "Unlike planned, implementation has not started, since another interim presentation took place."
- A quality goal pairs a stimulus with a measurable response: "An SPV node sends 100 requests to the network. No single full node handles more than 50% of them."
- Assumed values get declared once for the whole section: "Values are educated guesses unless stated otherwise."
- A cited bound appears next to the place where the implementation misses it, with the reason and a pointer to a better one.

## A README

Its reader decides whether to use the software and has never seen it.
Keep a README under 800 words, since its reader skims.
Its pictures show what appears on screen.
A product with a screen shows each capability in a screenshot, or a GIF for a hover, a jump or a fix being applied, with a one-line caption below each.
The screen of a command-line tool shows the terminal output of a command.
A writer without the running product marks each picture's place as an image link to the file that it needs, the shot described in its alt text: `![GIF needed: hover over a key, listing its layers](docs/hover.gif)`.
A capability with nothing to show on screen takes one line of text.
Edge cases, the full input list, the full tables of commands and settings and the algorithm go to reference pages, linked from the section that they deepen.
Contributor material goes on its own page, linked at the bottom.

Informing shape, for software whose value the reader already grants: name, one line on what it does, the hero picture, one section per capability with its picture, install, use, configuration, where it works, one line on internals, license.

A capability section names what the reader does, in its heading and in its caption.
The heading takes the imperative: "Snapshots at a glance" becomes "Restore any file from a snapshot".
Under a heading that names the goal, the caption opens on the reader's step: "`Ctrl+R` restores the file under the cursor." becomes "Press `Ctrl+R` to restore the file under the cursor."
A result that comes without a step names the software as the actor, with its own verb: "A file changed since the last snapshot gets a badge." becomes "Backup Lens marks each file changed since the last snapshot."
A view that the reader opens takes the click that opens it: "Click the backup entry in the status bar to open the last log."
Each caption still states one checkable fact.

Arguing shape, for software contradicting a default that the reader holds: name and what it does, the problem in the reader's own code, the incumbent's answer at its real cost in code, this answer to the same task in code, the cases that it fits, install and use, the next objection answered in code, license.
The two snippets are identical except for the answer.
Without a real default to argue against, the page takes the informing shape.
[eslint-plugin-exhaustive-deps-exclude](https://github.com/bjoern621/eslint-plugin-exhaustive-deps-exclude) runs the arguing shape end to end.
Its section order sets the model.
Its wording breaks these rules in places.

"What it does" names what the reader sees or gets, ahead of any input that the software reads.
The concept behind it waits until after the hero picture: "Later profiles override earlier ones." goes under the picture that shows the profiles.
A benefit reads as what happens: "zero-config" becomes "finds the bucket in the credentials that the cloud CLI already stores".
A check reads as the fact that its result tells the reader, in the words of its message on screen.
The intro names the kinds of input in one line, such as the tools whose files it reads.
"Where it works" names each of them in one line and links the reference page that lists their fields and variants.

Every capability line gets checked against the code before it ships.
Limits get stated as what works.
An unsupported case that the reader would assume works gets one line under "where it works".
The rest of the limits go to the reference page.
Leave out a section that the project has nothing for.

## A changelog

An entry names what somebody taking the release notices: behaviour, a message, a supported version, a shipped file.
A test script, a CI step and a refactor leave the published artifact as it was and get no entry.
Notes that announce the software to readers who never saw it, such as those of a 1.0 release, open with the README's lines on what it does.

## Completion criteria

- The page's question fits one sentence.
- Every code span on the page contains contract vocabulary, a config file that the reader edits, a term that the page defines or a command that the reader runs.
  A page whose title names the code is exempt.
- Every decision on a docs page takes one line.
- No page or section has more than its one lead sentence outside a diagram, a list or a table.
  `style-check.sh` reads three plain lines in a row, blank lines between them included, as a `prose-run`.
- Each flow between actors or steps in time is drawn in a diagram, rendered once with the Mermaid version of the place where it is read.
- No bullet under a diagram repeats a step that the diagram draws.
- Every capability claim has been checked against the code.
- A README names what the reader sees in one line, before the hero picture and before any input that the software reads.
- Each capability of a README that shows on screen has a picture or a marked place for one.
- Each capability heading of a README names the reader's action in the imperative.
  Each caption names the reader's step or the software with its own verb.
- The page has been read once more by a subagent handed the skill and the draft alone.
  Each finding got accepted or refused with a reason.
- `bash <skill-dir>/scripts/page-shape.sh <page>` has run.
  It measures length, line density, implementation spans and, on a README, the lines before the first picture and the words per picture.
  It names each signal outside the reference shape with the rule that it comes from.
  On a README, each signal asks for the edit that its rule names, such as text moved to a reference page, a picture added or a place marked for one.
  On another page, each signal asks for that edit or a reason to keep the number.
  To check one section of a README, run it on a file named `README.md` that opens on the section's `##` heading.
  A section without a picture raises no picture signal while it keeps to one line of text.
