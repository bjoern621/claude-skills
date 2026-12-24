---
name: writing-style
description: Style for repository prose and on-screen text that a human reads. Covers code and config comments, docstrings, identifiers, test names, log lines, Markdown docs, wiki pages, READMEs, changelogs, commit and PR bodies. Also covers every string on screen (labels, buttons, tooltips, dialogs, errors, empty states, CLI output) and store listings. Load before writing, editing or reviewing any of them, however small the edit. Also load it when the user asks to make text read less like AI or says "UI copy".
---

# Writing style

Every text that a person reads follows this page, in the author's voice.
What it explains and what it leaves out follows "What the reader has not seen" in the `responding` skill, which a hook of this plugin puts into every session.
Each kind of text adds its own page on top:
- a code or config comment, a docstring, a test name, a log line or an error that a developer reads: [comments.md](comments.md)
- a docs or wiki page, a README, an ADR, a report, a setup or contributing page, a changelog: [docs.md](docs.md)
- a string on screen, errors that a user reads and store listings included: [interface.md](interface.md)
- a PR, MR or issue description: the `pull-request` skill for its shape
- German text, cases that a rule here leaves open and the tells that no rule names: [reference.md](reference.md)
- whole passages that the user wrote or approved, to read before writing one of their kind: [examples.md](examples.md)

A chat reply follows the `responding` skill and takes its voice from the `caveman` plugin.
A document that an agent executes (a skill, `AGENTS.md`, `CLAUDE.md`, a prompt) takes its shape from `writing-for-agents` in `mattpocock-skills`.
A generated file takes its fixes in its generator or the generator's input.
A convention of the medium wins over a rule here on the point that it settles, such as case, punctuation or the wording of a marker.
Such a convention is written down in a source: a platform's guidelines and its own strings on the same surface, the documented conventions of a language, a tool or a forge, a format that a project's tooling checks or its history keeps.
For example, a macOS menu item takes Title Case and an ellipsis, as the menus of the system do: "Export as PDF…".
Every point that the convention leaves open follows this skill, which wins over other project style rules and a `CLAUDE.md`.

## Sentences

**Claim first, reason after.**
The claim opens the sentence.
The reason follows, after "because" or "since" where the reader cannot derive it.
It names a fact about the system or its reader, such as a constraint, a consequence or a cost: "The catalog leaves out the `#` source references, since they change with every edit."
A choice names its purpose after "to avoid" or "to prevent".
The cost that it accepts follows as its own sentence: "Sending skips the ACK wait to avoid blocking. The receiver might get a faulty message."

**Say what the thing does.**
A form of "to be" joining the subject to a noun re-labels it: `is a`, `is the`, `are the`, `serves as`, a possessive ("is this file's property") and a cleft ("those two are what the verdicts measure").
Give it a verb.
"The binding layer is a bridge." becomes "The binding layer redraws the view when the model changes."
The verb names the mechanism.
Verbs of place and possession such as "holds", "sits", "stands" and "lives", with a thing as subject, hide whether the code stores, returns, sends or calls it: "The token lives in the session." becomes "The session stores the token."
A predicate naming a state passes: "The buffer is full".
A glossary row keeps the copula.

**One point per sentence.**
A second subject with its own verb after `, and` or `;` starts a sentence of its own when it makes a second point.
"A tag marks a message, and a thread collects its tags." becomes "A tag marks a message. A thread collects its tags."
Two short clauses that make one point may share a sentence: "The cache misses, and the job reads from disk."
The length of the sentences follows their content: a long sentence with a subordinate clause, then a short one.
A run of sentences of one length and one shape reads as machine text.

**State the fact and stop.**
"X, not Y", "X, never Y", "not Y but X", "rather than", "instead of" and "X over Y" mirror the fact or hang a rejected option off it.
Cut the mirror: "Runs on a subscription rather than per token." becomes "Runs on a subscription."
Keep an alternative that the reader arrives holding, such as a tool's default or a habit:
- inline in an instruction, since the reader would act on it: "Use pnpm, not npm."
- in a parenthesis in a description: "Sessions expire after 14 days (the library's default: 30)."

A choice between two live options keeps both inline: "deleted rather than shortened".

**Plain words for a reader outside the field.**
"The runner leverages the cache." becomes "The runner reads the cache."
Cut inflated words, scaffolding phrases, ALL CAPS, bold terms inside a sentence and emoji: `style-check.sh` lists them.
"well" appears as "as well" alone.

**An instruction, an obligation or a right says so.**
A step that the reader takes is written in the imperative, after the goal that it serves: "To restart on file changes, run Node with `--watch`."
A tool reacting to a state hides the step: "Node restarts on file changes once `--watch` sits on its command line."
A choice left to the reader names the reader: "`--format` lets you choose JSON or YAML", never "`--format` chooses between JSON and YAML".
A contract that the reader fulfils (an input format, a key that a config needs, a resource that has to exist) takes "must", "must not", "may" and "should", each "should" naming the cost of ignoring it.
"Each key ends in `.yaml`. The key name plays no other role." becomes "Each key must end in `.yaml`. The key may take any name."
A right that a role, an access level or a grant gives its holder takes "can" and "cannot", in its description and in a label asking who holds it: "Can edit pages" under Editor, "Who can edit" over an access setting.
What the system does on its own and the result of a broken contract keep the indicative, with the system as subject: "Without the ConfigMap, the pod hangs in `ContainerCreating`."
German takes "muss", "darf nicht", "darf", "sollte" and "kann", with "muss nicht" for "need not".

**Cut a restriction that narrows nothing.**
Delete `only`, `just`, `simply` or `merely` and reread.
Same meaning: the word goes.
Wider meaning: keep it, as in `// Safe only on the render thread.`

**Let a fact stand alone.**
Cut `so`, `thus` and `which means` where the reader derives the consequence.
Cut a tacked-on participle (`, improving stability`): it claims a result that the clause never showed.
A participle naming the action that the code takes passes: `Unknown log level, defaulting to INFO`.

**Describe what stands.**
"now", "new", "no longer", "not yet", "currently", "recently", "soon", dates and counts that other work changes belong in commits and changelogs.
The same goes for the discussion and the earlier versions behind a text, which its reader never saw: a sentence answering them answers no question that the reader has.
State the invariant that produces the fact.

**Leave numbers and lists open.**
A number or a list that the code sets goes stale with the next edit to the code.
"Retries three times" becomes "retries a few times".
A list names a few members and says that more exist: "providers such as Gmail and Outlook".
List a closed set that the reader has to hit in full where the reader looks it up: the values that a field accepts, in the reference for that field.
The exact number belongs beside the code that sets it.

**"would" for the path argued against.**
"Leaving the rule on would report each dependency twice."
A path that the page offers keeps the indicative.

**Punctuation.**
A period, comma, colon or parenthesis takes the place of an em-dash, a `─` or a spaced hyphen used as one, outside the box-drawing lines of an ASCII diagram.
An en dash between two numbers passes: "3–4 €".
Straight quotes, one layer of parentheses, a hyphenated pair in front of its noun alone ("a high-quality report").
No comma before `and` or `or` closing a list: "resolver, fetcher and linker".
A slash for "or" passes: "testing / reviewing".

## Behaviour

Interface behaviour reads as the sequence that a user sees, trigger, state and result: "The first file needs accepting. Every file after it arrives without a prompt."
A text on a change to that behaviour opens on what the person can do afterwards, then names one place or step per sentence: "You can drop a file onto any open chat. A drop on the chat list starts a new chat with that file."
A change that nobody sees opens on the problem that it ends, then gives the fix: "Two tabs saving one draft overwrote each other. Each save sends the draft's version and fails on a stale one."
A fix line names the behaviour that it ends and, in parentheses, what that behaviour broke: "Fix payload being modified (broke file transfer)".
An issue reports what works, what fails and what should happen.

## Line breaks

Markdown and commit bodies take one sentence per source line, whatever its width.
A wiki page, an issue, a PR or MR description and a review note show every line break: each paragraph and each bullet goes in as one line.

## Pattern check

Hooks of this plugin run `scripts/style-check.sh` without being asked:
- after each Write or Edit, on the lines that it wrote
- on the message of each `git commit -m` or `-F`, which they refuse while a `fix` hit remains

A `fix` hit breaks the rule that it names wherever it occurs: fix it.
For the `read` hits, a PR or issue body and strings on screen, run the script by hand: `bash <skill-dir>/scripts/style-check.sh <file>`, or the text on stdin, where `<skill-dir>` names the folder of this page.
The file name tells the script the kind of text: `.md` reads as a doc, a source file by its comments.
Any other name, such as `msg.txt`, passes unread with a notice on stderr: pass `--as` with the kind.
`--as doc` reads Markdown, `--as commit` a commit message, `--as pr` a PR, MR, issue or wiki body, `--as code` the comments of a source file, `--as ui` one string on screen per line and `--as store` one store listing.
A `read` hit marks a candidate: fix it or keep it where its rule allows the case.
`--list` prints every check.
A run without hits leaves the reading to do, since a fluent, empty sentence matches no pattern.
The reading ends once each sentence written or touched has been read against each rule under "Sentences".

## Rewriting

A rewrite keeps every fact of its draft.
`bash <skill-dir>/scripts/preserve-check.sh <draft> <rewrite>` lists each negation, hedge, number, quote, code span and URL that the rewrite changed, dropped or added.
It exits 1 when it prints a line.
Read each line and restore what the rewrite lost by mistake.
A drop made on purpose, such as a hedge on a fact that the rewrite states flat, needs no restoring.
A rewrite adds nothing that the draft lacked: no fragments for effect, no invented number, name or example, no stakes that the facts do not show.

## Reviewing

A finding names the rule in this skill that the text breaks.
Text breaking no rule here is left as written.
A tell from [reference.md](reference.md) counts once it forms a pattern across the page.
A fix follows these rules itself.

A commit body over five lines and a new doc page get a review by a subagent before they leave the editor.
The subagent starts with a fresh context, on another model than the writer where the harness offers one.
Its brief contains this skill, the page for the kind of text and the draft alone.
It returns findings, each with its line and its rule.
It rewrites nothing.
The writer accepts or refuses each finding with a reason.
