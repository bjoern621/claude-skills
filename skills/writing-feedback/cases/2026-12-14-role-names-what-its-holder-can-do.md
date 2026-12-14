---
date: 2026-12-14
verdict: bad
source: collab-platform mockups, the role dropdown on a group's settings page (boards.cjs UnitRoles), with siblings in ui.cjs channelWho, areas/30-chn.cjs and docs/administration.md
---

## Verdict
"here writing style the admin and "member" are personifyed (or so idk the correct term in english). but idomatic writing would much rather be Admin "can do xyz / can set" beacuse these are roles you know? fix that!"

## Text
Option descriptions under each role in a role dropdown:
- Admin: "Manages members, channels and policies of Product. Deletes messages of others"
- Member: "Reads and writes in Product, creates channels and calls anyone in Halden"
- Guest: "Reads and writes in Product, with no other group and no people list"

Siblings of the same class:
- a section heading on a channel's settings page: "Who reads and writes in design"
- a field label: "Who reads and writes"
- a radio option description: "Everyone in Product reads and writes here"
- a row under a group in a channel's access list: "Reads and writes here since Nov 28."
- lists of roles in the administration doc: "Guest:" followed by "- Reads and writes in each channel that they got added to, from their add on", "Admin:" followed by "- Sets the policies of their level"
- a sentence after the guest list: "In each channel, a guest reads nothing sent before their add, whichever way they came."

## Patterns
- A permission described as an action that its holder takes: "Reads and writes in Product" under a role, "Who reads and writes" as the label of an access setting. A role, an access level or a grant names what its holder can do. Rule: SKILL.md "An instruction or an obligation on the reader says so" named "must", "may" and "should" for a contract alone. "Terms and names" covered a verb promising ongoing behaviour from something fixed. Cause: Narrow (a fresh reader rewrote the access heading, the field label and the radio description with "can", citing "Terms and names". Its brief named the access section with "can", which may have led it there. It turned the access row into "Read and write access since Nov 28". It kept "Reads and writes in Product alone" under Guest and "Reads and writes" and "Sets the policies" in the doc's role lists.).

After the edit, SKILL.md "An instruction, an obligation or a right says so" gives a right "can" and "cannot", in its description and in a label asking who holds it.
reference.md draws the line between "can" for a right and "may" for a freedom inside a contract.

## Rewrite
- Admin: "Can manage members, channels and policies of Product and delete messages of others."
- Member: "Can read and write in Product, create channels and call anyone in Halden."
- Guest: "Can read and write in Product alone, with no people list."
- "Who can read and write in design"
- "Who can read and write"
- "Everyone in Product can read and write here."
- "Can read and write here since Nov 28."
- "A guest can:" followed by "- Read and write in each channel that they got added to, from their add on", "An admin can:" followed by "- Set the policies of their level"
- "In each channel, a guest cannot read anything sent before their add, whichever way they came."
