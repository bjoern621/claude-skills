---
date: 2026-12-11
verdict: bad
source: Collab mockups (generated design canvas), board script app/areas/50-cl.cjs:22, footer of the Add people picker in the call with Nadia
---

## Verdict
On a screenshot of the picker: "remove "your chat with nadia ...""

The same report judged a group label under each person ("Jonas Petersen, Mobile"), a fault in the mockup data that the main thread fixed apart from this case.

## Text
A call runs in the direct message with Nadia.
The More menu of the call bar shows "Add people".
Its picker lists Jonas, Lea and Aiyana, each with a Call button.
Calling one moves the call into a new group chat of Nadia, that person and the reader.
The direct message keeps its messages.
The group chat starts without them.

The footer under the list:
"The call moves into a new chat with Nadia, the person that you add and you. Your chat with Nadia stays between the two of you."

A note on the same board said: "Your chat with Nadia keeps its messages between the two of you."

## Patterns
- A string about an action names a part outside the thing that the action moves or ends: "Your chat with Nadia stays between the two of you." Rule: interface.md "Per surface", confirmation, "A line names a part that the action leaves alone only where the action's name reads as taking it along", and reference.md "Describe what stands", an absence named where a reader would restore it. Cause: Ambiguous, with Narrow (the rule sat under confirmation dialogs, and its exception tested what a name "reads as". Both readers kept the line under that exception: "Add people" in a direct message "reads as bringing them into it" or "into that conversation and its history". Both also cited the absence rule in reference.md. One reader turned the line into its negated twin, "The group chat does not show your messages with Nadia.").

The earlier case of this rule: 2026-12-06-dialog-names-what-stays ("The other 3 people stay in it.").
The writer's install already held the rule of that case (0480d7b).
No stale session caused the repeat.

After the edit, two readers cut the Nadia line and cited interface.md "Shape".
Two further readers cut the four lines of 2026-12-06-dialog-names-what-stays, kept "The mail stays with each provider" of 2026-11-24-delete-account-dialog and kept the denial of a ring in 2026-12-06-tooltip-leans-on-label behind the action.

## Rewrite
"The call moves into a new chat with Nadia, the person that you add and you."
