# Writing style reference

Edge cases for the rules in [SKILL.md](SKILL.md), under each rule's name, the rules for German text and the tells that no rule there names.

## Plain words for a reader outside the field

"well" appears as "as well", a water well or good health.
Every other sense takes another word: "valid" for "well-formed".

## Say what the thing does

The copula opens a paragraph more often than anywhere else, setting up a contrast.
Cutting the contrast and keeping the copula leaves "A finding is a claim.", which states nothing.
- Bad: "`StopSync` is a function that stops syncing." Good: "`StopSync` closes the watch. Closing a closed watch succeeds."
- Bad: "TokenIssuer serves as the boundary between login and session storage." Good: "TokenIssuer mints a session token once login succeeds."

A light verb with the actor left out hides the action the same way: "gets a badge", "get listed", "receives a reminder".
The reader learns neither who acts nor what the action looks like.
- Bad: "A stale lock gets a warning." Good: "The scheduler warns on each stale lock."
- Bad: "Branch names get suggested from the remote." Good: "Type a branch name to pick one from the remote."

## State the fact and stop

A reader arrives holding an alternative when something pointed them at it: a default that the tool ships with, a habit taught by the predecessor or the option recommended a sentence earlier.
In a description, its parenthesis gets worded differently at each use on a page: "The resolver reads the lockfile (the manifest, up to 3.2)."
A plain negative about one subject passes: `// nil when the profile sets no timeout.`
An option that nobody proposed gets cut, rebuttal included: "A tempting approach would be", "You might think X, but", "To be clear".

## An instruction, an obligation or a right says so

A step toward an optional goal counts as an instruction as well: the goal in front leaves the choice to the reader.
A sentence on what the system does without the reader keeps the system as subject: "The job scans the window and retries once."
A choice that the reader makes names the reader, in a description as well: "The theme setting lets you pick a light or a dark sidebar."

A description in the present tense hides which parts of a contract the reader has to meet.
For example, a Helm chart reads a ConfigMap of Kestra flows per entry:
- Bad: "Die ConfigMap eines abgeschalteten Eintrags lesen die Jobs nicht. Jeder Key endet auf `.yaml` und hält genau einen Flow als reines Kestra-YAML. Der Flow trägt `id:` und `namespace:` auf oberster Ebene. Der Name des Keys spielt sonst keine Rolle."
- Good: "Für einen abgeschalteten Eintrag darf die ConfigMap fehlen. Jeder Key muss auf `.yaml` enden und genau einen Flow als reines Kestra-YAML enthalten. Der Flow muss `id:` und `namespace:` auf oberster Ebene tragen. Der Key darf sonst beliebig heißen."

The consequence keeps the indicative: "Fehlt sie, hängt der Pod in `ContainerCreating`, bis `activeDeadlineSeconds` den PostSync-Job scheitern lässt."

A right does nothing itself.
A description of it in the present tense makes its holder act all the time: "Posts in every channel" under a role claims that every holder posts.
"can" names what the right lets its holder do, whether the reader holds it or someone else.
"may" names a freedom inside a contract that the reader fulfils: "The key may take any name."
A list of the rights of a role opens on "An editor can:", each bullet on the bare verb.
- Bad: "Editor: Edits pages and uploads files." Good: "Editor: Can edit pages and upload files."
- Bad: "Who edits this space" over the access setting. Good: "Who can edit this space"
- Bad: "Viewer: Sees no drafts." Good: "Viewer: Cannot see drafts."

## Cut a restriction that narrows nothing

- Bad: "Only after the lockfile is written does the install proceed." Good: "The install proceeds after the lockfile is written."
- Bad: "The only thing that matters for throughput is the batch size." Good: "Batch size sets throughput."
- Bad: "The accent marks the one filled button." Good: "Each screen fills one button."

An exclusivity that a reader has to honour becomes an invariant: "Only WriteManifest writes manifest.json."

## Describe what stands

Name a state that the running system passes through, in the past tense or with "no longer" and "not yet": "Disconnected", "expired", "hosts that are no longer reachable".
Name a version that a contract fixes: "requires Postgres 14 or newer".
An absence gets named where a reader would restore it: the missing thing looks required, matches its neighbours or sat in a version that this reader used.
A mockup's old label or a draft raises no expectation in its reader.
A part on screen that an action leaves alone follows interface.md "Shape", whatever a reader fears for it.
The absence follows the fact that it qualifies.
- Bad: "No email goes out. Anyone with the link can join the group." Good: "Copies an invite link to the group. Anyone with the link can join. No email goes out."
Elsewhere, naming an absence teaches a capability and then takes it away.
"There is no way to apply this without a restart." becomes "Applying restarts the service."

## German text

German text follows German grammar: a comma before every subordinate clause, the English terms of the field with their article ("der Branch", "das Dependency").
Quotation marks pair „ with “: „Text“.
A decimal takes a comma: "3,5 Prozent".
A genitive takes no apostrophe: "Peters Projekt".
A dash in a sentence gives way to a comma, a colon or a parenthesis, as in English.
An en dash between two numbers passes: "3–4 €".
A filler verb gives way to the plain verb: "verfügt über einen Cache" becomes "hat einen Cache", "stellt eine Erweiterung dar" becomes "erweitert", "kommt beim Import zum Einsatz" becomes "läuft beim Import".
"ist" and "hat" in place of a filler verb pass, while "X ist ein Y" that re-labels a thing still takes a verb, as "Say what the thing does" asks.
An English idiom translated word for word gives way to the German one: "macht Sinn" becomes "ergibt Sinn", "in 2026" becomes "2026".

## Tells that no rule names

A voice tell (rule of three, transition openers, uniform rhythm) fires on a pattern across the page.
One instance of it passes.
- Rule of three: a list of three items chosen for rhythm.
- Prompt echo: a heading whose first sentence restates it.
- A question answering itself: "Why does it restart? Because the settings file changed."
- Synonym cycling: one entity renamed across a page to avoid repeating a word.
- Bold label plus colon on each bullet.
- Title Case headings where the medium sets no case for them.
- Transition openers on consecutive paragraphs: "Additionally", "Furthermore", "Moreover", "Des Weiteren", "Zusätzlich".
- A closing recap or the same closer under each section.
- Chat leftovers: "Certainly! Here is", "I hope this helps", `oaicite`.
- A rule written as decree: "Red belongs to destruction and no other fill exists." becomes "Red marks a destructive action."
- A tool given a will: "The reconciler fixes itself" becomes "The reconciler rereads the settings on every pass."
- A negated actor: "no job deletes it" or "kein Job löscht" puts the stress on an actor that the reader never expected.
  The negation belongs on the verb of the thing concerned: "Einen Flow, den jemand von Hand aus dem KV-Key entfernt, löscht kein Job mehr." becomes "Ein Flow, den jemand von Hand aus dem KV-Key entfernt, wird nicht gelöscht."
- Uniform rhythm: every sentence in a passage the same length and shape.
- A hedge on a fact: "probably", "should fix", "hopefully".
  A guess gets marked as a guess, apart from the facts: "(is the peer disconnected?)".
- A commit or PR that talks about itself: "This commit adds", "This PR".
- A test tally as proof: "All 47 tests pass."
- A claim of size without a number: "significantly faster", "greatly improves".
- A heading that announces its section: "Why this matters", "Key features", "Under the hood".
- A count leading into a list: "Three reasons:".
- A turn that waves off a problem: "Despite these challenges".
- Padding words that add no fact: "various", "respective", "a number of".
- Stacked negated fragments: "No setup. No config."
- Invisible characters inside text: a zero-width space, a soft hyphen, a byte order mark.

A sentence that a cut left empty gets rewritten around a fact.
A dead sentence costs the reader more than the tell that it replaced.
