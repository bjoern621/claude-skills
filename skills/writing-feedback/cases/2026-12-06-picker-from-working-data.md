---
date: 2026-12-06
verdict: bad
source: chat reply in collab-platform, a sketch of the notification picker for a group during design work on the Collab mockups
---

## Verdict
"warum sthet da "wie web" das macht in diesem kontext keinen sinn. ai ist schlecht im kontext. kontext bestimmt was geschirben wird und was nicht. (finde hier beispiele). mache eine analyse zu kontext im schireben. ändere dann den writing style. außerdem: im writing style muss eine gewisse flughöhe gehalten werden. also nicht zu speziell werden aber aich nicht zu wage, das ist auch kontext. z.b. regeln (aus retrospektive) tendieren dazu zu spezifisch zu sein. nud eigentlich ist eine allgemeine regeln nötig."

## Text
The conversation had settled one notification level per channel, inherited from a default in Settings, then from the group, then set on the channel.
The user had never named a group "Web".
In the mockup data, group Product sits inside group Web, whose level reads muted.

```
Benachrichtigungen für Product
( ) Alle Nachrichten
( ) Erwähnungen
(•) Wie Web: Still        ← geerbt, Quelle genannt
( ) Aus
```

## Patterns
- The writer's working data handed to a reader who never held it: "Wie Web: Still". Rule: SKILL.md "Plain words for a reader outside the field" (a tool's internals) and "A real case anchors a rule" (a case from reality, with named actors). Cause: Narrow (both readers kept the group, as "Wie die Gruppe Web (Stumm)" and "Same as Web (Muted)", citing "Facts and scope", since the label agrees with the data, and interface.md "The part that acts gets named". The rules covered a tool's internals and left the writer's own working material open. "Named actors" pulled toward a name from the data).
- A note explaining the writer's own picture: "← geerbt, Quelle genannt". Rule: SKILL.md "Short", each line earns its place, and the `caveman` ban on arrows. Cause: Held (both readers cut it).
- Detail above the level of the question: the user weighed a concept, and the sketch answered with one group of the mockup data. The user adds that rules written in a retrospective stay at the level of their incident where the class needs a general rule. Rule: docs.md "A heading names the rule at the level where it applies", for doc headings alone. Cause: Uncovered and Buried (asked to write an instruction from an incident, both readers found no rule in SKILL.md on the level of detail, since SKILL.md sends an instruction file to `writing-for-agents`. Both took the shape "trigger, action, incident in one line" from the global CLAUDE.md).

Both readers found a gap the user left open: the sketch put the inherited row in the slot of Muted, so a group could not pick Muted for itself.
Each reader got `SKILL.md`, `reference.md` and `interface.md`, the mockup data, a summary of the conversation and the sketch.

## Rewrite
```
Benachrichtigungen für Product
(•) Standard: Erwähnungen
( ) Alle Nachrichten
( ) Erwähnungen
( ) Still
( ) Aus
```
