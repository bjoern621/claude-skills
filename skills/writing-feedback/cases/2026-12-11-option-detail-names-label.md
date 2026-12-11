---
date: 2026-12-11
verdict: bad
source: helm-values-lens src/editor/commands.ts, the detail line of the "All releases" item in the release picker (fixed in 5b242f4)
---

## Verdict
"remove "with the release naem" from this. that unneed detail in this context"

## Text
The release picker opens with the placeholder "Select the release whose values the inlay hints show".
Each release item shows the release name, its chart and where it comes from.
Where several releases read the file, an item "All releases" with the description "not recommended" comes first.
Picking it shows one inlay hint per release on each key line, each hint opening on the name of its release.

- Detail: "Shows one inlay hint per release on each line, with the release name. Lines get long."

## Patterns
- A detail of the result that sways no choice: "with the release name". Rule: SKILL.md "Short", each line earns its place by a fact that the reader needs, beside interface.md "Per surface", option description, "the observable effect". Cause: Ambiguous (both readers kept the name and made it more exact, "each release's name and value" and "after its name", citing "the observable effect" and "Facts and scope". Neither read "Short" against it, since the phrase does carry a fact).

The reader picks between one release and all of them.
How each hint gets labelled changes nothing in that pick.
The inlay hints show the names once picked.

Both readers also changed "on each line" to "on each key", since the inlay hints sit on key lines alone.
Both flagged the description "not recommended" as a verdict on a choice under interface.md "Voice".
The user kept it, and the case 2026-12-11-option-marker-stays settles the clash.

After the edit, both readers cut the name and cited the option description line.
They wrote "Shows the values of all releases side by side." and "Shows every release's value side by side on each key."

## Rewrite
"Shows one inlay hint per release on each line. Lines get long."
