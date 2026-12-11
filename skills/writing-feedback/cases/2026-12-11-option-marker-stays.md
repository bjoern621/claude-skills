---
date: 2026-12-11
verdict: good
source: helm-values-lens src/editor/commands.ts, the description of the "All releases" item in the release picker
---

## Verdict
"not recommend stays"

The user answered a question whether to drop the description "not recommended", which the readers of the case 2026-12-11-option-detail-names-label had flagged.

## Text
The release picker (a VS Code quick pick) opens with the placeholder "Select the release whose values the inlay hints show".
Each release item shows the release name as `label` and its chart as `description`.
Where several releases read the file (`releases.length > 1`), an item "All releases" comes first.

- `label`: "All releases"
- `description`: "not recommended"
- `detail`: "Shows one inlay hint per release on each line. Lines get long."

## Patterns
- A marker beside the label of an option that works at a cost: "not recommended". Rule: interface.md "Voice", "Opinions, verdicts on a choice, jokes and asides stay out." Cause: Conflict, settled for the user's verdict under step 6 (both readers of the case 2026-12-11-option-detail-names-label flagged the marker as a verdict on a choice).
- A detail that names the cost of the marked option: "Lines get long." Rule: interface.md "Per surface", option description. Cause: Held.

The marker steers a reader who skims the list before the detail names the cost.
VS Code marks a recommended extension or setting the same way.
After the edit, "Voice" keeps a verdict out of a sentence.
"Option description" lets a marker in the platform's words stand beside the label.

After the edit, both readers kept the marker and cited "Option description".
Both still cut "with the release name" from the detail of the earlier case.
Both wrote the marker as "Not recommended" under interface.md "Shape", sentence case, which the user's verdict left open.
The case 2026-12-11-convention-over-rules settles it for the convention of the platform.
