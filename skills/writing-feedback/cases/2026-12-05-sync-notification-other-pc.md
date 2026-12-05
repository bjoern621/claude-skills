---
date: 2026-12-05
verdict: bad
source: nixos-config modules/gnome-text-editor-sync/notify.py at 182833c, two desktop notifications under the app name "Texteditor"
---

## Verdict
"ändere den text. irgrndiwe Texteditor, Tabs under Entwrüfe synchronierisrt. und der Text irgendwie offene dateien mit Server synchroniert oder so. "also mit andern worter: weil der adnere pc könnte ja auch merhere sein und so... also mehr allgemein schirebne und tehnicsh""

## Text
Each laptop syncs the GNOME Text Editor folder with one Syncthing relay on the server.
The relay's `config.xml` lists the device ID of each laptop.
A new laptop adds its own.

- after the closed editor's session reached the relay: "Tabs und Entwürfe gesendet", below it "Der andere PC holt sie ab, sobald er online ist."
- after a session from the relay arrived: "Tabs und Entwürfe empfangen", below it "Der Editor lädt sie beim nächsten Start."

## Patterns
- Names a count of peers that the system leaves open: "Der andere PC". The relay serves any number of laptops. Rule: interface.md "Per surface", a text holds for one item and for several. Cause: Narrow and Buried (both readers wrote "Der andere Laptop", citing SKILL.md "Terms and names", since the module and the relay docs say "other laptop". Neither cited the rule: its example counts files. It sat last under "Per surface", where a reader of a notification stops at Status).
- A summary naming the direction of a transfer in place of the state that the reader gets: "gesendet" and "empfangen". Both sides hold the same tabs and drafts afterwards. Rule: interface.md "Per surface", a status names what the state means for the reader. Cause: Narrow (both readers turned "gesendet" into "Tabs und Entwürfe auf dem Server", citing Status. Both kept "empfangen" under "Reviewing", since the rule lists no notification and names no step verb).
- Predicts what another machine does, which this one cannot see: "holt sie ab, sobald er online ist". Rule: none. Cause: Uncovered (one reader wrote "Der andere Laptop holt sie dort ab, sobald er online ist.", the other "holt sie ab, sobald er den Server erreicht").

Each of the two readers got the current `writing-style`, the old `notify.py`, the module `default.nix` and the relay's `docs.md` and `config.xml`.
Both found a fact gap that the user left open: a session arriving while the editor runs gets overwritten at its close.

## Rewrite
- sent: "Tabs und Entwürfe synchronisiert", below it "Offene Dateien und Entwürfe liegen auf dem Server."
- received: "Tabs und Entwürfe synchronisiert", below it "Neuer Stand vom Server. Der Editor lädt ihn beim nächsten Start."
