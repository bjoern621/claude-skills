---
date: 2026-11-28
verdict: bad
source: Conquordle phone mockup (Design canvas artifact), clock pill in the top bar of the waiting screen
---

## Verdict
"\"your turn ended\" is bad. more like \"you are dnoe for today!\" or \"you xxx minutes for today's move\""

## Text
The clock pill reads "Day 9 of 30" on its first line.
Its second line per screen:

- waiting screen, after the player pressed End turn: "Your turn ended"
- reinforce and attack screens: "6 h left today"
- board screen, while the player owes a turn: "Your turn is open"

## Patterns
- A status in the voice of a system event: "Your turn ended". It reports the game's state change, where the player wants to know whether anything is left for them to do. Rule: SKILL.md "Behaviour", a status names its cause. Cause: Narrow (the rule asks for the cause alone. Two readers handed back four reports, and each kept a system state: "Turn ended" twice, "Your turn ended" kept once, "Waiting for other players" once, the last citing that rule). Also Conflict: interface.md "Voice", the person reading goes unnamed, pulled two reports to drop "Your". Settled for "you", since SKILL.md "An instruction or an obligation on the reader says so" holds that direction.
- A countdown without its object: "6 h left today". It never says what the time is left for. Rule: none. Cause: Uncovered (the reports wrote "6 h to midnight" twice and "Day ends in 6 h" twice. They cited SKILL.md "Facts and scope" and moved the consequence out of the pill, citing interface.md "Tooltip", anything to act on goes in the interface proper).
- The same system voice on the board screen: "Your turn is open". Rule and cause as the first pattern (all four reports wrote "Your turn").

Each of the two readers got the current `writing-style` and the game's turn, round and midnight-skip rules in the spec's terms.
Their fact check held: midnight skips nobody on the attack screen, since a turn counts as played once its reinforcements sit on the board.
"Done for today" can turn false, since a round can reopen the same evening once everyone has played.

## Rewrite
- waiting screen: "You're done until round 15"
- reinforce screen, while midnight would skip the turn: "6 h 12 min left to place your troops"
- attack screen: no countdown, since midnight skips nobody who placed their troops
- board screen: the reinforce screen's countdown while it holds, "Your move" otherwise
