---
date: 2026-12-12
verdict: bad
source: chat reply in a collab-platform session on the end-to-end encryption design
---

## Verdict
"does that mean the someone cant join until all other devices are online?? thats UNACCEPTABLE! always keep in mind the user story flow / USE CASES in mind! the use cases must be pssible"

The agent answered: "My 'every member's device checks' was badly worded".

## Text
Every member's device checks that signature before it confirms a device or accepts a self-join.

The facts behind it: each MLS group member checks the identity key signature of a new device on its own, the next time that member's device comes online.
The new device joins at once.
Nobody waits for anybody.

Earlier in the same session, the agent recommended a design and took the recommendation back one turn later, once the user asked how Discord does it.

## Patterns
- A quantifier that leaves open when the step runs and who waits: "Every member's device checks [...] before it confirms". Rule: none, writing-style "Behaviour" covers interface behaviour alone and never reached a chat reply. Cause: Uncovered.
- A design described from the system's side, without the flow of the person who joins: who acts, who has to be online, how long they wait. Rule: none. Cause: Uncovered.
- A recommendation made before it got checked against a product that the user knows. Rule: none. Cause: Uncovered.

## Rewrite
A new device joins the group at once.
Each other member's device checks its identity key signature the next time it comes online.
Nobody waits for anybody: a member offline for a week checks on return.
