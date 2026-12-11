---
name: writing-style
description: Style for repository prose and on-screen text that a human reads. Covers code and config comments, docstrings, identifiers, test names, log lines, Markdown docs, wiki pages, READMEs, changelogs, commit and PR bodies. Also covers every string on screen (labels, buttons, tooltips, dialogs, errors, empty states, CLI output) and store listings. Load before writing, editing or reviewing any of them, however small the edit. Also load it when the user asks to make text read less like AI or says "UI copy".
---

# Writing style

Every text that a person reads follows this page, in the author's voice.
Each kind of text adds its own page on top:
- a code or config comment, a docstring, a test name, a log line or an error that a developer reads: [comments.md](comments.md)
- a docs or wiki page, a README, an ADR, a report, a setup or contributing page, a changelog: [docs.md](docs.md)
- a string on screen, errors that a user reads and store listings included: [interface.md](interface.md)
- a PR, MR or issue description: the `pull-request` skill for its shape
- a case that a rule here leaves open and the tells that no rule names: [reference.md](reference.md)

A chat reply takes its voice from the `caveman` plugin.
A document that an agent executes (a skill, `AGENTS.md`, `CLAUDE.md`, a prompt) takes its shape from `writing-for-agents` in `mattpocock-skills`.
"The reader's context" below holds for both.
A generated file takes its fixes in its generator or the generator's input.
A convention of the medium wins over a rule here on the point that it settles, such as case, punctuation or the wording of a marker.
Such a convention stands in a source: a platform's guidelines and its own strings on the same surface, the documented conventions of a language, a tool or a forge, a format that a project's tooling checks or its history keeps.
For example, a macOS menu item takes Title Case and an ellipsis, as the menus of the system do: "Export as PDF…".
Every point that the convention leaves open follows this skill, which wins over other project style rules and a `CLAUDE.md`.

## Language

English and German text follow their own grammar.
Every rule holds in both languages, except those that rest on English grammar: `that` in a relative clause, the comma before `and`, "would", "well" and American spelling.
German text sets a comma before every subordinate clause, takes the quotation marks that the project uses and keeps the English terms of its field with the field's article: der Branch, der Token, das Dependency.

## The reader's context

What the reader holds at the moment of reading decides what a text says and what it leaves out.
That reader holds what the page, the screen or the conversation has set up so far, plus the words of their field.
Names, terms and examples come from there.
The writer's working material stays out: sample data, mockup names, internal file names and a tool's internals ("hunks", "connmark").
A piece of it that the reader needs gets the reader's word, or a gloss at first use.
For example, a sharing menu sketched for a reader who weighs the account default shows "Account default: Team", where "Like Q3 Drafts: Team" names a folder from the test data.
A text describing one thing (a tooltip, an option description, alt text, a docstring) opens on what that thing does, for a reader who skipped its label or name.

The detail sits at the level of the reader's question.
A question about a concept gets the concept and one case, a question about a build the names, values and steps.
A rule and its heading state the class of problem at the level where it applies, in a doc, a skill or an instruction file alike.
One real case follows after "for example", or a restatement after "meaning".
A rule at the level of its incident, such as one class name or one flag, misses the next instance.
A rule without a case, such as "write clearly", leaves the reader nothing to test it against.
The case comes from the reader's world, with named actors and the sizes that the format fixes: "Chunk 1 can end on the first two bytes of a four-byte code point. Chunk 2 starts with the other two."
A reason can point at a product that the reader knows: "A Discord chat never gets summarised either."

## Sentences

**Claim first, reason after.**
The claim opens the sentence.
The reason follows, after "because" or "since" where the reader cannot derive it.
It names a fact about the system or its reader, such as a constraint, a consequence or a cost: "The `#` source references stay out of the catalog, since they change with every edit."
A choice names its purpose after "to avoid" or "to prevent".
The cost that it accepts follows as its own sentence: "Sending skips the ACK wait to avoid blocking. The receiver might get a faulty message."

**Say what the thing does.**
A form of "to be" joining the subject to a noun re-labels it: `is a`, `is the`, `are the`, `serves as`, a possessive ("is this file's property") and a cleft ("those two are what the verdicts measure").
Give it a verb.
"The binding layer is a bridge." becomes "The binding layer redraws the view when the model changes."
A predicate naming a state stays: "The buffer is full".
A glossary row keeps the copula.

**One independent clause per sentence.**
`, and` or `;` leading into a second subject with its own verb becomes a period.
"A tag sits on a message, and a thread carries its tags." becomes "A tag sits on a message. A thread carries its tags."
One subject with two verbs stays one sentence where both verbs make one point: "The job scans the window and retries once."

**State the fact and stop.**
"X, not Y", "X, never Y", "not Y but X", "rather than", "instead of" and "X over Y" mirror the fact or hang a rejected option off it.
Cut the mirror: "Runs on a subscription rather than per token." becomes "Runs on a subscription."
An alternative that the reader arrives holding, such as a tool's default or a habit, stays:
- inline in an instruction, since the reader would act on it: "Use pnpm, not npm."
- in a parenthesis in a description: "Sessions expire after 14 days (the library's default: 30)."

A choice between two live options stays inline: "deleted rather than shortened".

**Short.**
A description fits one line.
A bullet carries one point, as a short noun phrase where it can: each result that the reader checks apart, such as "Clears the cache" and "Ends every session", takes its own bullet, whether the two share a sentence or follow one another.
The longer wording stays when the shorter one would drop a fact.
Each line earns its place by a fact that the human reader needs.

**Plain words for a reader outside the field.**
"The runner leverages the cache." becomes "The runner reads the cache."
Cut inflated words, scaffolding ("Note that", "At its core"), ALL CAPS, bold terms, emoji and "well" outside "as well".

**Flat facts.**
A rule that the system holds reads flat, with "never" or "always": "One mail belongs to one linked mailbox."
A fact carries no "probably", "presumably" or "(not checked)".
A guess stays apart from the facts, marked as a guess: "(is the peer disconnected?)".
An open problem gets named as open, with its workaround and the issue that tracks it: "An own domain avoids this problem (tracked in Task-91)."

**An instruction or an obligation on the reader says so.**
A step that the reader takes stands in the imperative, after the goal that it serves: "To restart on file changes, run Node with `--watch`."
A tool reacting to a state hides the step: "Node restarts on file changes once `--watch` sits on its command line."
A choice left to the reader names the reader: "`--format` lets you choose JSON or YAML", never "`--format` chooses between JSON and YAML".
A contract that the reader fulfils (an input format, a key that a config needs, a resource that has to exist) takes "must", "must not", "may" and "should".
"Each key ends in `.yaml`. The key name plays no other role." becomes "Each key must end in `.yaml`. The key may take any name."
A "should" names the cost of ignoring it.
What the system does on its own and the result of a broken contract stay indicative, with the system as subject: "Without the ConfigMap, the pod hangs in `ContainerCreating`."
German takes "muss", "darf nicht", "darf" and "sollte", with "muss nicht" for "need not".

**Cut a restriction that narrows nothing.**
Delete `only`, `just`, `simply` or `merely` and reread.
Same meaning: the word goes.
Wider meaning: it stays, as in `// Safe only on the render thread.`

**Let a fact stand alone.**
Cut `so`, `thus` and `which means` where the reader derives the consequence.
Cut a tacked-on participle (`, improving stability`): it claims a result that the clause never showed.
A participle naming the action that the code takes stays: `Unknown log level, defaulting to INFO`.

**Describe what stands.**
"now", "new", "no longer", "not yet", "currently", "recently", "soon", dates and counts that other work changes belong in commits and changelogs.
The same holds for the discussion and the earlier versions behind a text, which its reader never saw: a sentence answering them answers no question that the reader holds.
State the invariant that produces the fact.

**Leave numbers and lists open.**
A number or a list that the code sets goes stale with the next edit to the code.
"Retries three times" becomes "retries a few times".
A list names a few members and says that more exist: "providers such as Gmail and Outlook".
A closed set that the reader has to hit stays complete where the reader looks it up: the values that a field accepts, in the reference for that field.
The exact number lives beside the code that sets it.

**"would" for the path argued against.**
"Leaving the rule on would report each dependency twice."
A path that the page offers keeps the indicative.

**Keep `that` in a relative clause.**
"the files the build reads" becomes "the files that the build reads", whatever the subject: "everything that you need".

**Punctuation.**
A period, comma, colon or parenthesis takes the place of an em-dash, a `─` or a spaced hyphen standing in for one, outside the box-drawing lines of an ASCII diagram.
Straight quotes, one layer of parentheses, a hyphenated pair in front of its noun alone ("a high-quality report").
No comma before `and` or `or` closing a list: "resolver, fetcher and linker".
A slash for "or" stays: "testing / reviewing".

## Terms and names

One concept keeps one name in every file, page and interface.
Where the platform, an outside tool or the field has a word in its menus, settings, output or docs for a thing, an action, a behaviour, a state or an error, that word in full replaces the project's own term, a shortened one included, and the writer's own phrase, in the text at hand and in every sibling that shares it: "Quick Fix" for "fix" and "minimap" for "the overview of the file at the right edge" in a VS Code extension, "Freeze Top Row" for "keep the first row in view" in Excel.
One word keeps one sense through a text, inside a compound as well: "The backup job runs at night. Restore the backup from the list." becomes "The backup job runs at night. Restore a copy from the list."
A term that reads several ways gets pinned down: "per instance" names an environment, a server or a chart version.
A verb promising ongoing behaviour from something fixed takes the verb that fits: "The snapshot mirrors production" becomes "The snapshot comes from production".
Two concepts that a reader could merge stay apart in every sentence, with their relation stated: "Signing in to Pidgemail and linking a mail account stay independent." "Unreachable hosts form a subset of the hosts without a route."

A term gets its meaning at first use, after "means that": "Blocking means that one block of a message or file goes out until the receiver confirms it."
An acronym gets spelled out once.
A short gloss sits in quotes and parentheses behind the term, a synonym after "also": `the sequence number ("version") of the LSA`, "all peers (also nodes)".
An existing text that fits gets reused before a new one gets written.

A name states the role in the project's own words.
It runs longer where that makes it clearer: `worker` becomes `background mail sync worker`.
A term of one provider among several stays out of a project name: Gmail's "archive" means nothing in Outlook.
A name matches its siblings: a new bot takes the naming pattern of the other bots.

## Facts and scope

A sentence agrees with the code or the page that it describes: a summary that holds in every case agrees as well as the conditions behind it.
Every path, name, namespace and version that it names exists as named.
Two places stating one fact agree.
Where they differ, the source that owns the subject settles it.

A thing gets described by what it serves and where it stops: "The WireGuard VPN gives internet and LAN access from a region with restricted internet. It reaches none of the services."
A guarantee names what it covers, then what it leaves untouched: "Blocking keeps the current block apart from other blocks of the same message type. Messages of another type stay unaffected."
A condition gets both branches: "With the blockchain subsystem, the node serves these functions as well. Without it, the node ignores the requests."
A weakness names the failure, the quality that it costs and who stays unaffected.
A process names its start state, the step that it repeats and when it stops.
A value taken from an outside source links that source beside the value.

Items that a reader compares side by side (option cards, table rows, parallel bullets) fill the same slots in the same order, each slot with one kind of content.
"2 vCPU, 4 GB RAM" beside "Enough for small sites" becomes "2 vCPU, 4 GB RAM" beside "1 vCPU, 2 GB RAM".
Amounts that a reader compares take one base and one written form, each with its unit: "$12 per month" beside "$130 per year" becomes "$12 per month" beside "$10.83 per month".

## Behaviour

Interface behaviour reads as the sequence that a user sees, trigger, state and result: "The first file needs accepting. Every file after it arrives without a prompt."
A text on a change to that behaviour opens on what the person can do afterwards, then names one place or step per sentence: "You can drop a file onto any open chat. A drop on the chat list starts a new chat with that file."
A change that nobody sees opens on the problem that it ends, then gives the fix: "Two tabs saving one draft overwrote each other. Each save carries the draft's version and fails on a stale one."
A fix line names the behaviour that it ends and, in parentheses, what that behaviour broke: "Fix payload being modified (broke file transfer)".
An issue reports what works, what fails and what should happen.

## Line breaks

Markdown and commit bodies take one sentence per source line, whatever its width.
A wiki page, an issue, a PR or MR description and a review note show every line break: a paragraph goes in as one line.

## Pattern check

To catch what a pattern can find, such as `, and`, `;`, a dash or a copula, run `bash <skill-dir>/scripts/style-check.sh <file>` on the draft right after its first write.
A commit message or a description goes in on stdin: `printf '%s\n' "$message" | bash <skill-dir>/scripts/style-check.sh`.
`--as pr` reads a PR, MR, issue or wiki body, `--as ui` one string on screen per line and `--as store` one store listing.
A source file gets its comments checked alone.
A `fix` hit breaks the rule that it names wherever it stands: fix it.
A `read` hit marks a candidate: fix it or keep it where its rule allows the case.
`--list` prints every check.
A run without hits leaves the reading to do, since a fluent, empty sentence matches no pattern.

## Reviewing

A finding names the rule in this skill that the text breaks.
Text breaking no rule here stays as written.
A tell from [reference.md](reference.md) counts once it forms a pattern across the page.
A fix follows these rules itself.

## Completion criteria

- The page for the kind of text, where one exists, has been read and its own criteria checked.
- Every sentence written or touched has been read against each rule under "Sentences", one rule at a time.
- `style-check.sh` has run on the text as it leaves the editor.
  Each hit got fixed or kept where its rule allows the case.
- Every name, term and example has been read against what the reader holds at that point.
- Every fact, name, path and term has been checked against its source before the text leaves the editor.
  A pushed commit or a posted comment stays as written.
- A commit body over five lines has been read once more by a subagent handed this skill and the draft alone.
  Each finding got accepted or refused with a reason.
