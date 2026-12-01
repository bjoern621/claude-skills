---
date: 2026-12-01
verdict: bad
source: README.md of helm-values-lens at commit 7ab59f9
---

## Verdict
"make the readme have more verbs or "actions". verbs create a better reading expericne also review against writin style etc"

## Text
Headings of the capability sections:

"## Final values in templates", "## Typos fixed in one keystroke", "## Schema errors before the deploy", "## Completion from the chart", "## Every place a key lives", "## Each release at a glance", "## One file, many releases"

Captions under their pictures:

"Each `.Values` read in a chart template shows the value that the release renders."
"A key that no chart reads gets a warning and a quick fix that renames it to the key a typo away."
"A value that the chart's `values.schema.json` rejects gets an error where `helm template` would fail."
"Keys and values get suggested from the chart defaults, its templates and its schema."
"`Shift+F12` lists each layer that sets a key and each template line that reads it. `F12` jumps to the line whose value wins. `F2` renames the key in all of them."
"Above each Application, Helmfile release, HelmRelease or kustomization: its layers, its chart files and its rendered manifests."

From "Install" and "When nothing shows up":

"Remote charts and rendered manifests need `helm` on your `PATH`."
"The output channel `Helm Values Lens` lists each release found and each chart that failed to load. A values file that no release reads gets no hints."

## Patterns
- Noun-phrase heading where the reader acts: "Typos fixed in one keystroke", "Every place a key lives". Rule: docs.md "A page", a README addresses the reader in the imperative, which names sentences and leaves headings out. The informing shape asked for "each capability as one checkable fact". Cause: Narrow (one reader turned all seven headings into the imperative, citing the register rule. The other kept all seven as noun phrases, since "no rule calls for a change").
- Light verb with the actor left out: "gets a warning", "gets an error", "get suggested". Rule: SKILL.md "Say what the thing does" lists forms of "to be" alone. Cause: Narrow (both readers kept "gets a warning" and "gets an error". One kept "get suggested").
- Verbless capability line: "Above each Application, ...: its layers, its chart files and its rendered manifests." Rule: SKILL.md "Say what the thing does". Cause: Held (both readers gave it a verb. Given the code lens commands in the brief, a third reader wrote "Click a link in it to open the final values").
- A key or a panel as subject where the reader does the step: "`Shift+F12` lists each layer", "The output channel `Helm Values Lens` lists". Rule: SKILL.md "An instruction or an obligation on the reader says so" and docs.md register. Cause: Held (both readers put both into the imperative).

## Scope
One reader turned every caption goal-first, the hero line included: "To see every layer that sets a key, hover the key."
SKILL.md asks for a step "after the goal that it serves".
A capability heading names that goal already.
docs.md "A README" lets the caption under such a heading open on the step.
A setup step keeps its condition first.

## Rewrite
Commit 0f8b8e7 in helm-values-lens, for example:

```markdown
## Fix a typo in one keystroke

Helm Values Lens warns on each key that no chart reads.
Its quick fix renames the key to the one a typo away.

## Find every place a key lives

Press `Shift+F12` to list each layer that sets a key and each template line that reads it.
Press `F12` to jump to the line whose value wins.
Press `F2` to rename the key in all of them.

## Open a release's values, chart and manifests

Click the code lens above each Application, Helmfile release, HelmRelease or kustomization to open its final values, its chart files or its rendered manifests.
```
