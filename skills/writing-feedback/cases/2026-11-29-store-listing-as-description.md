---
date: 2026-11-29
verdict: bad
source: Discord App Directory description of the Conquordle application, set through PATCH /applications/@me
---

## Verdict
"this is more of a dsrciption than real marketing: [the text] but other activities are more like: Intense 3D action platformer overloaded with guns, unique heroes, and endless waves of aliens. Tournaments, leaderboards, and endless campaigns to conquer or Be the first to zero cards by swapping hands, skipping players, and reversing turns in this Crazy Eights inspired card game! or A Texas hold 'em style card game where you can prove your Poker prowess! Enjoy stickers, emotes, decorative card-backs and more. In Showdown mode compete with your server for the top spot on the leaderboard and earn the quarterly crown! or Unleash your inner Grandmaster by playing multiple games of Chess at once vs anybody on your server."

The four samples come from the listings of other Discord Activities.
The user offered them for their register, with "!" and hype words such as "Intense" and "prowess" in it.

## Text
"World conquest for a Discord channel, played over days. Everyone takes their turn at the same time, whenever they like: reinforce, attack, fortify. A player without a turn by midnight gets skipped. The lobby sets the map, the day cap and the goal: every region, every capital or a secret mission. Start a game with /conquordle or from the app launcher."

## Patterns
- A category label as the opener: "World conquest for a Discord channel, played over days." It names the genre where the reader wants the goal that they chase. Rule: none for a store listing. docs.md "A README" asks for what the reader sees or gets. Cause: Uncovered (both readers kept a neutral opener: "Conquordle runs a world conquest game for a Discord channel, over days." and "Players in a Discord channel fight over the world map for days.").
- A rules recital in a pitch: "A player without a turn by midnight gets skipped." and "The lobby sets the map, the day cap and the goal". Rule: none. Cause: Uncovered (both readers kept both sentences and sharpened them against the spec: "Play every day. Otherwise the game skips your turn at midnight." and "The game's creator picks settings such as the map").
- A how-to line in a pitch: "Start a game with /conquordle or from the app launcher." Rule: none. Cause: Uncovered (both readers kept "Start a game from the app launcher.").
- No group for the reader to play with: the text names the players "a Discord channel" and "Everyone". Rule: interface.md "Voice", the reader gets "you" where a string tells them what they own, owe or may do. Cause: Uncovered (neither reader added the reader's group).
- A pitch held to the voice of interface text: one reader cited interface.md "Voice", "Facts and trades, with the decision left to the reader. Opinions, verdicts on a choice, jokes and asides stay out.", and found that the rules "leave only flat facts, so the text reads as a summary of the rules more than an invitation". Shape bans `!`. Cause: Conflict, settled by the user: asked whether store copy may take a louder tone with `!` and hype words like the samples, the user answered "yes louder tone". Facts still hold.

Each reader got the current `writing-style` and the game's facts in the spec's terms.
Both found a false fact: no `/conquordle` slash command exists, since `deploy-commands.js` registers the launcher's Entry Point command alone.
Both judged docs.md "A README" the closest page for a reader who has never seen the product.

## Rewrite
"Conquer the world with your server! Reinforce your regions, roll the dice against your neighbors and smash through their borders, a few minutes a day, whenever you like. Everyone plays at once, so the front lines shift every round. Sweep the map, seize every capital or pull off your secret mission before your friends see it coming. Every midnight, the day's battles land in your channel!"
