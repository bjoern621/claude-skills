---
date: 2026-12-11
verdict: good
source: helm-values-lens src/editor/commands.ts, the description of the "All releases" item in the release picker, and package.json, the command titles
---

## Verdict
"zu den fragen: 1. ja, conventions over regeln. 2. auch hier (allgemeiner formuliert als nur vscode): conventions (in tools/programming langues/ comments/PR / Plattform , wathever) take precedence"

The user answered two questions left open by the case 2026-12-11-option-marker-stays.
The first asked whether the marker of the release picker keeps its lowercase, as VS Code writes the markers of its own quick picks ("recently used").
The second asked whether the command titles keep Title Case, as every command title of VS Code does.

## Text
The release picker (a VS Code quick pick) opens with the placeholder "Select the release whose values the inlay hints show".
Where several releases read the file, an item "All releases" comes first.

- `label`: "All releases"
- `description`: "not recommended"
- `detail`: "Shows one inlay hint per release on each line. Lines get long."

The command titles in `contributes.commands` of `package.json`, each shown in the command palette after the category "Helm Values Lens":

- "Show Final Values"
- "Render Release"
- "Reload Releases"
- "Select Release for Inlay Hints"
- "Add Release from a Chart and Values Files"

## Patterns
- A marker in the case that the platform gives its own markers on the same surface: "not recommended" in lowercase beside the label of a quick pick item. Rule: interface.md "Shape", "Sentence case everywhere", and "Per surface", option description, which listed "Not recommended". Cause: Conflict, settled for the convention under step 6 (both readers of 2026-12-11-option-marker-stays wrote "Not recommended").
- A command title in the case that the platform gives its own commands: "Select Release for Inlay Hints" in Title Case. Rule: interface.md "Shape", "Sentence case everywhere", and reference.md, "Title Case headings" as a tell. Cause: Conflict, settled for the convention under step 6.

The user widened the answer beyond VS Code.
A convention of the medium (a platform's guidelines and its own strings, a language's or a tool's conventions, a forge's or a project's format) wins over a rule of writing-style on the point that it settles.
Every point that the convention leaves open follows writing-style.
SKILL.md states this beside its rule on project style rules.
interface.md "Shape" takes sentence case where the platform sets none, and its option description line takes the marker in the platform's words, case and place.
comments.md "Messages" takes the case of a message from the language's convention.
