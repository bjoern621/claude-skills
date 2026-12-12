---
date: 2026-12-12
verdict: bad
source: chat reply in a collab-platform session on the protobuf crate for the WebSocket protocol
---

## Verdict
The user asked the same question again: "what is the best?"

## Text
The user asked: "best protobuf librariy for websocket in collab plattform / pro / cons?"
`Cargo.lock` already held `prost 0.14.6`, `prost-types` and `pbjson 0.9.0` through LiveKit.

**Recommendation: `prost` 0.14 with `prost-build`.** LiveKit already brings it in: `Cargo.lock` holds `prost 0.14.6` and `prost-types`, so it adds no new dependency.

**Why protobuf at all, when client and server are both Rust?** The server updates on its own schedule. A laptop that stayed closed for a week then connects with an older client. Protobuf skips fields it does not know, so the old client keeps working. [...]

**Options:**
- **`prost`** (tokio-rs)
  - Pro: most used, and LiveKit uses it. [...]
  - Con: unknown fields get dropped on re-encode. [...]
- **`protobuf`, the official crate from Google (v4)** [...pros/cons...]
- **`rust-protobuf` v3** [...]
- **`quick-protobuf` / `pb-rs`** [...]

## Patterns
- A pick named in a word other than the question's and backed by convenience alone: "Recommendation: `prost` [...] so it adds no new dependency". Rule: none. Cause: Uncovered (reader B opened on "Use prost." backed by LiveKit alone. Reader A opened on "**prost.**" but led its reasons with "already in your build through LiveKit").
- A detour that the question never asked for, between the pick and the options: "Why protobuf at all, when client and server are both Rust?". Rule: responding "The reader", the detail at the level of the question, and the tell "A question answering itself" in writing-style `reference.md`. Cause: Held (both readers put the version case after the comparison. Both still wrote two paragraphs on it, citing the use-case and flow rules).
- A survey without a ranking: four options with pros and cons of equal weight, none saying why it loses to the pick. Rule: none. Cause: Uncovered (both readers wrote equal pro and con blocks for every crate).

After the edit, both readers opened on "Best: `prost`.", put the merits ahead of `Cargo.lock` and gave each other crate the drawback that loses it to `prost`.
One of them put the con of `prost` and its fix between the pick and the other crates, as a use case that the pick slows.

## Rewrite
**Best: `prost`.**
Most Rust projects that speak protobuf use it.
It gets regular maintenance and generates plain Rust structs.
With `protox` the build parses the `.proto` files in Rust and needs no `protoc`.
LiveKit already pulls in `prost 0.14.6`: nothing new enters the build.
- Google's `protobuf` v4 loses: it needs a C toolchain and ships as beta.
- `rust-protobuf` v3 loses: Google's v4 took over its line.
- `quick-protobuf` loses: it has seen few releases in recent years.
