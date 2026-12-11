---
date: 2026-12-11
verdict: bad
source: helm-values-lens src/editor/statusBar.ts:61 before 3ea21b7, the tooltip of the release item in the status bar
---

## Verdict
"rewrite everything that has ai tells or is against writin style or ai slop skills. for example "The hints follow the one named here" is a big ai tell. its much rather "Inlay hints are shown for the selected release" (or sth like that). rewrite all comments and texts and stuff like that"

## Text
The status bar item shows the release whose values the inlay hints show, with a count such as "web (2)".
A click opens a picker of the releases that read the active file.
The command behind the click carries the title "Select Release for Hints".

- Tooltip: "2 releases read this file. The hints follow the one named here. Click to pick another."

## Patterns
- A vague referent pointing at the widget itself: "the one named here". Rule: SKILL.md "The reader's context", a text describing one thing opens on what it does, and interface.md "Per surface", tooltip, words that hold without the label. Cause: Held (both readers put the name of the release into the tooltip and cited the tooltip line. The text dates from 59fdafd on 2026-11-23, before v2.18.0 and v2.19.0 added both rules).
- A figurative verb for what the screen shows: "The hints follow". Rule: SKILL.md "Say what the thing does" and "Terms and names", a verb promising ongoing behaviour. Cause: Held (both readers wrote "show the values of").
- A house term where the platform has its own: "hints" for what VS Code calls inlay hints. Rule: SKILL.md "The reader's context", the writer's own phrase for an effect that the field already names, and "Facts and scope", a term from an outside tool takes the tool's own words. Cause: Conflict, settled under step 6 without the user (both readers kept "hints" and cited interface.md "Words", terms from the project's design or style document, and SKILL.md "One concept keeps one name", since the command title says "Hints". The outside-tool rule named states and errors and sat under "Facts and scope", away from the term rules).
- A house verb where the platform has its own: "pick" for VS Code's "select". Rule: as above. Cause: Narrow (one reader changed it to "select" to match the command title, the other kept "pick". Neither cited the platform's word).
- A compression into a riddle: six words for "the release whose values the hints show is the one whose name this item shows". Rule: interface.md "Voice", a sentence that the reader stops to decode. Cause: Held for one reader. The other wrote "The hints show web", which drops "the values of" again.

Both readers opened the tooltip on what the item lets the reader do ("Lets you select the release whose values the hints show."), citing the tooltip line.
The fix in a83f7db opens on the count.

After the edit, three of four readers wrote "inlay hints" and "select" and named the command title as a sibling to rename.
The fourth kept "hints" for as long as the command title kept it, before the rule named the siblings.
A sweep over all cases after v2.21.0 still kept "hints", since nothing in the rule named a shortened platform word.
With "in full" and "a shortened one included" in the rule, both readers after that wrote "inlay hints".
In the 2026-11-17 menu case, every reader kept "as written" but one, who wrote "spelled exactly".
A reader on v2.20.0 kept it as well, so the miss predates this edit.
The readers found no word for it in VS Code, and one judged "exact" too close to its "Match Case" toggle.

## Rewrite
"2 releases read this file. Inlay hints show the values of the selected release. Click to select another."
