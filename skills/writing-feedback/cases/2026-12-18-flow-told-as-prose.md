---
date: 2026-12-18
verdict: bad
source: collab backend docs/decisions/encryption.md, the section "Removing" of the ADR on the encryption protocol, before commit 0c38569
---

## Verdict
"also: text paragraphs are no longer allowed in docs. use diagram instead to show things visually!!. and also good strcuture is eneded! negative examples "The server proposes each removal.
The next device of a member that comes online confirms it.
A device that sends confirms every waiting removal before its message goes out.
Until then the server withholds new messages from the removed person.
After each change, the device that made it reports the place of each device in the group, since the server needs that place to propose a removal.
The server accepts the first change of each group state and rejects the rest.
A device whose change the server rejected catches up and tries again.""

## Text
The section "Removing" under "Decision", as the user quoted it:

```
The server proposes each removal.
The next device of a member that comes online confirms it.
A device that sends confirms every waiting removal before its message goes out.
Until then the server withholds new messages from the removed person.
After each change, the device that made it reports the place of each device in the group, since the server needs that place to propose a removal.
The server accepts the first change of each group state and rejects the rest.
A device whose change the server rejected catches up and tries again.
```

The rest of the page held the same shape: "Joining", "History", "Sender", "Identity" and "Cost" each ran from 7 to 25 plain lines, one sentence per line, with no list, table or diagram among them.
The options sat as bold pseudo-headings over runs of sentences.

## Patterns
- A flow between actors told as a run of sentences: the server proposes, the next device confirms, the server withholds, the device reports, the server rejects, the device retries. Rule: docs.md "Steps, snippets and figures" ("A diagram for a flow. Mermaid `sequenceDiagram` or `flowchart` comes first"). Cause: Buried and Conflict (both readers of "Joining", "Removing" and "History" kept every flow as sentences and drew no diagram. The rule sat as one bullet in a section on setup steps. The ADR rule under "Decisions, reports and requirements" gave a run of three prose sentences as its example). Settled under step 6: a section "Diagrams, lists and tables" holds the rule for every kind of docs page. The ADR example takes a table and bullets.
- No structure: facts on one question after another as an unbroken run of plain lines, under headings that name a topic ("History" ran 25 lines). Rule: none bans a paragraph of prose on a docs page. "A table for comparable data" asked for three data points per row. "A page" asked for "The first three lines answer the question", a run of prose. Cause: Uncovered (both readers split "History" into three or four paragraphs of prose and kept every sentence, citing "One screen per section"). `style-check.sh --as doc` marks three plain lines in a row as `prose-run`, since a long page hides the run from its writer.
- Bullets under a diagram that repeat its steps: the first rewrite of "Removing" listed "The server proposes each removal" and the other steps again below the sequence diagram that drew them. Rule: docs.md "A diagram for a flow" asked for "two lines of consequence after it" and left open what those lines hold. Cause: Ambiguous (found in the first rewrite of the page, fixed in backend 31a5558). The bullets under a diagram carry a reason, a limit or a rule over every step.

## Rewrite
```mermaid
sequenceDiagram
    participant S as Server
    participant R as Device of the removed person
    participant M as Next device of a member
    participant O as Other device of a member
    S->>S: Propose the removal
    S--xR: Withhold new messages
    M->>S: Come online, or send a message
    M->>S: Confirm every waiting removal, before its own message
    O->>S: Confirm the same group state
    Note over S: Accepts the first change of each group state
    S-->>O: Reject
    O->>S: Catch up, then try again
    M->>S: Report the place of each device in the group
    Note over S: Needs those places to propose the next removal
```

The first rewrite kept the steps as bullets under the diagram, until backend 31a5558 cut them.
The whole page took the same shape: the options in a table with a verdict row, the terms in a table, a diagram per flow (adds, self-joins, the key backup, the handover, the sender check, call keys, the signature of a new device) and the costs as bullets under a heading per area.
