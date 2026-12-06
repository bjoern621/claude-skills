---
date: 2026-12-06
verdict: bad
source: Collab mockups (scratch build), app/ui.cjs joinCallBtn, the tooltip of the "Join call" button in a channel header
---

## Verdict
"a tooltip is like a description and dscriptions should not "voraussetzen" that someone has read the actual button. so this tooltip: Nobody gets a ring. Members of the channel see the call and join it. is bad becaue it setzt voraus dass der button gelesen wurde? do you understand the context thing here?"

## Text
In an earlier version of the mockup, the header button of a channel read "Call".
The user had it renamed to "Join call", since "Call" suggests that other people get rung.
A channel call rings nobody.
The sibling `callBtn` in a direct message reads "Call", with the tooltip "Start a call in this conversation".

- `joinCallBtn`: "Nobody gets a ring. Members of the channel see the call and join it."

## Patterns
- A description that leans on its label: the tooltip never says what the button does. Its first sentence answers the debate over "Call" and "Join call". Rule: interface.md "Per surface", tooltip, adding what the label leaves out. Cause: Conflict, settled for the user's verdict under step 6 (both readers flagged "Start a call" on `callBtn` as repeating the label, citing that rule, and cut the action to "Rings everyone in this conversation" and "Rings everyone named here". The brief named the action of `joinCallBtn`, so both opened that tooltip on it).
- A denial of an expectation that the reader never formed: "Nobody gets a ring" negates what the old label implied, a label that the reader of the mockup never saw. Rule: reference.md "Describe what stands", an absence named where the missing thing was there before. Cause: Ambiguous (both readers moved the denial behind the action, citing interface.md "Shape", the fact that carries the decision comes first. One kept it with the reason that the channel button "used to read Call", since "was there before" left open before whom).

Both readers found fact gaps that the user left open: "Join call" labels a button that starts a call where none runs, and "this conversation" on `callBtn` misreads in a profile or a contact row.

## Rewrite
- `joinCallBtn`: "Starts a call in this channel, or joins the call that runs there. Members of the channel see it and can join. Nobody gets rung."
- `callBtn`, rewritten to the same slots: "Calls the people in this conversation. Their app rings."
