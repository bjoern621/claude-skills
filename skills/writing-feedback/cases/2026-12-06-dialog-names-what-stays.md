---
date: 2026-12-06
verdict: bad
source: Collab mockups (generated design canvas), board SwitchCall, plus three sibling dialogs that the main thread cut
---

## Verdict
On a screenshot of the dialog body, pointing at "The other 3 people stay in it.": "unneeded technical bescription"

## Text
The dialog that the user judged, title "Switch to a call in engineering?", buttons "Switch call" and "Cancel":
"You leave the call in 🎨 design. The other 3 people stay in it."

Siblings of the same class that the main thread cut in the same mockups, which the user did not judge:
- Delete group "Delete Product?": "Its 12 members stay members of Web." (group Product sits inside group Web. Membership flows up.)
- Delete message: "The audit log names the channel and Tomás Ruiz, without the text."
- Delete section: "The audit log names the section and both channels."

## Patterns
- A confirmation names a part that the action leaves alone and that no reader expected it to take: "The other 3 people stay in it.", "Its 12 members stay members of Web." Rule: interface.md "Per surface", confirmation of an action that cannot come back, "what goes, what stays and whether it comes back". Cause: Conflict, settled under step 6 without the user (both readers kept both lines and cited that bullet. One gave the line a fear that the reader would hold, "that switching ends the call for everyone". The bullet pulled against SKILL.md "Each line earns its place by a fact that the human reader needs" and against reference.md, which names an absence only where the reader would restore it. The bullet also covered an action that cannot come back alone. Switching calls can come back).
- A confirmation describes what the system records behind the screen: "The audit log names the section and both channels." Rule: none on confirmations, SKILL.md "The reader's context" covers a tool's internals and leaves a feature that the product shows elsewhere (the audit log page) open. Cause: Uncovered (both readers kept both audit lines as "what stays: a record". One added a line "It does not keep the text.").

Both readers got `SKILL.md`, `interface.md`, `reference.md`, the four dialogs and the facts of the data model.
Both also flagged "You can't undo this." against "negatives spelled out", the emoji in the channel names, "Removes" beside a title saying "Delete" and counts that read wrong at 1.
The user judged none of these.
Two readers handed the edited skill cut all four lines from the dialogs and kept the line on mail staying with its provider in the 2026-11-24 account dialog.

## Rewrite
"You leave the call in 🎨 design."

The emoji belongs to the channel, whose icon takes any emoji in the app.
The siblings lose the lines quoted above and keep the rest.
